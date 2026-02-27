<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateServiceRequestRequest;
use App\Http\Requests\HandleRevisionRequest;
use App\Http\Requests\SubmitToCaRequest;
use App\Http\Requests\UploadDocumentRequest;
use App\Http\Resources\AccountantServiceResource;
use App\Models\Service;
use App\Models\ServiceRequestDocument;
use App\Models\User;
use App\Models\UserService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AccountantController extends Controller
{
    use ApiResponse;

    // ── Assigned Users ────────────────────────────────────────────────────────

    /**
     * GET /accountant/users
     * List all users assigned to the authenticated accountant.
     */
    public function getAssignedUsers(Request $request)
    {
        $users = User::where('accountant_id', $request->user()->id)
            ->select('id', 'name', 'email', 'mobile_number', 'city', 'state', 'created_at')
            ->orderBy('name')
            ->get();

        return $this->successResponse($users, 'Assigned users fetched successfully');
    }

    // ── Service Requests ─────────────────────────────────────────────────────

    /**
     * GET /accountant/service-requests
     * All service requests for the authenticated accountant's users.
     */
    public function index(Request $request)
    {
        $assignedUserIds = User::where('accountant_id', $request->user()->id)->pluck('id');

        $query = UserService::with(['user', 'service', 'service.category', 'requestDocuments'])
            ->whereIn('user_id', $assignedUserIds)
            ->orderBy('created_at', 'desc');

        // Optional status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Optional search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('user', fn($q) => $q->where('name', 'like', "%$search%")
                ->orWhere('email', 'like', "%$search%"))
                ->orWhereHas('service', fn($q) => $q->where('name', 'like', "%$search%"));
        }

        $requests = $query->paginate($request->get('per_page', 15));

        return $this->successResponse(
            AccountantServiceResource::collection($requests)->response()->getData(true)
        );
    }

    /**
     * GET /accountant/service-requests/{id}
     * Single service request detail.
     */
    public function show(Request $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        return $this->successResponse(
            new AccountantServiceResource($userService->load(['user', 'service', 'service.category', 'requestDocuments', 'requestDocuments.uploadedBy']))
        );
    }

    /**
     * POST /accountant/service-requests
     * Create a service request on behalf of an assigned user.
     */
    public function store(CreateServiceRequestRequest $request)
    {
        $accountant = $request->user();

        // Ensure user belongs to this accountant
        $targetUser = User::where('id', $request->user_id)
            ->where('accountant_id', $accountant->id)
            ->first();

        if (!$targetUser) {
            return $this->errorResponse('The selected user is not assigned to you.', 403);
        }

        // Prevent duplicate active request for same user + service
        $exists = UserService::where('user_id', $request->user_id)
            ->where('service_id', $request->service_id)
            ->whereNotIn('status', [UserService::STATUS_CANCELLED, UserService::STATUS_COMPLETED])
            ->exists();

        if ($exists) {
            return $this->errorResponse('This user already has an active request for the selected service.', 422);
        }

        $userService = UserService::create([
            'user_id'        => $request->user_id,
            'accountant_id'  => $accountant->id,
            'service_id'     => $request->service_id,
            'status'         => UserService::STATUS_PENDING,
            'notes'          => $request->notes,
        ]);

        return $this->successResponse(
            new AccountantServiceResource($userService->load(['user', 'service'])),
            'Service request created successfully',
            201
        );
    }

    /**
     * PATCH /accountant/service-requests/{id}/status
     * Transition status (accountant-allowed transitions only).
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string',
        ]);

        $userService = $this->findOwnedRequest($id, $request->user());

        if (!$userService->canTransitionTo($request->status, 'accountant')) {
            return $this->errorResponse(
                "Invalid status transition from '{$userService->status}' to '{$request->status}'.",
                422
            );
        }

        $userService->status = $request->status;
        $userService->save();

        return $this->successResponse(
            new AccountantServiceResource($userService->load(['user', 'service'])),
            'Status updated successfully'
        );
    }

    /**
     * DELETE /accountant/service-requests/{id}
     * Cancel a request (only when pending or document_collection).
     */
    public function cancel(Request $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        $cancellable = [UserService::STATUS_PENDING, UserService::STATUS_DOCUMENT_COLLECTION];

        if (!in_array($userService->status, $cancellable)) {
            return $this->errorResponse(
                'Only requests in pending or document collection status can be cancelled by an accountant.',
                422
            );
        }

        $userService->status = UserService::STATUS_CANCELLED;
        $userService->save();

        return $this->successResponse(null, 'Service request cancelled successfully');
    }

    // ── Documents ─────────────────────────────────────────────────────────────

    /**
     * GET /accountant/service-requests/{id}/documents
     * List all documents for a request.
     */
    public function listDocuments(Request $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        $documents = $userService->requestDocuments()
            ->with('uploadedBy')
            ->orderBy('document_type')
            ->orderByDesc('version')
            ->get()
            ->map(fn($doc) => array_merge($doc->toArray(), ['file_url' => $doc->file_url]));

        return $this->successResponse($documents, 'Documents fetched successfully');
    }

    /**
     * POST /accountant/service-requests/{id}/documents
     * Upload one or more documents.
     */
    public function uploadDocuments(UploadDocumentRequest $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        $uploadableStatuses = [
            UserService::STATUS_PENDING,
            UserService::STATUS_DOCUMENT_COLLECTION,
            UserService::STATUS_REVISION_REQUESTED,
        ];

        if (!in_array($userService->status, $uploadableStatuses)) {
            return $this->errorResponse(
                'Documents can only be uploaded when the request is pending, in document collection, or under revision.',
                422
            );
        }

        // Auto-advance status to document_collection
        if ($userService->status === UserService::STATUS_PENDING) {
            $userService->status = UserService::STATUS_DOCUMENT_COLLECTION;
            $userService->save();
        }

        $uploadedDocs = [];
        foreach ($request->documents as $item) {
            /** @var \Illuminate\Http\UploadedFile $file */
            $file = $item['file'];
            $type = $item['type'];

            // Determine next version for this document type
            $version = ServiceRequestDocument::where('user_service_id', $userService->id)
                ->where('document_type', $type)
                ->max('version') ?? 0;
            $version++;

            $path = $file->store("service_documents/{$userService->user_id}/{$userService->id}", 'public');

            $doc = ServiceRequestDocument::create([
                'user_service_id' => $userService->id,
                'uploaded_by'     => $request->user()->id,
                'document_type'   => $type,
                'file_path'       => $path,
                'file_name'       => $file->getClientOriginalName(),
                'file_size'       => $file->getSize(),
                'mime_type'       => $file->getMimeType(),
                'version'         => $version,
                'notes'           => $item['notes'] ?? null,
            ]);

            $uploadedDocs[] = array_merge($doc->toArray(), ['file_url' => $doc->file_url]);
        }

        return $this->successResponse($uploadedDocs, count($uploadedDocs) . ' document(s) uploaded successfully', 201);
    }

    /**
     * DELETE /accountant/documents/{docId}
     * Remove a specific document.
     */
    public function deleteDocument(Request $request, $docId)
    {
        $doc = ServiceRequestDocument::findOrFail($docId);

        // Ensure the document belongs to one of the accountant's requests
        $userService = $this->findOwnedRequest($doc->user_service_id, $request->user());

        $deletableStatuses = [
            UserService::STATUS_PENDING,
            UserService::STATUS_DOCUMENT_COLLECTION,
            UserService::STATUS_REVISION_REQUESTED,
        ];

        if (!in_array($userService->status, $deletableStatuses)) {
            return $this->errorResponse('Documents cannot be deleted at this stage.', 422);
        }

        Storage::disk('public')->delete($doc->file_path);
        $doc->delete();

        return $this->successResponse(null, 'Document deleted successfully');
    }

    // ── CA Submission & Revision ──────────────────────────────────────────────

    /**
     * POST /accountant/service-requests/{id}/submit-to-ca
     * Submit request to CA. Requires at least 1 uploaded document.
     */
    public function submitToCa(SubmitToCaRequest $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        if ($userService->status !== UserService::STATUS_DOCUMENT_COLLECTION) {
            return $this->errorResponse(
                "Submission to CA is only allowed when status is 'document_collection'. Current status: '{$userService->status}'.",
                422
            );
        }

        $docCount = $userService->requestDocuments()->count();
        if ($docCount === 0) {
            return $this->errorResponse(
                'At least one document must be uploaded before submitting to CA.',
                422
            );
        }

        $userService->update([
            'status'             => UserService::STATUS_SUBMITTED_TO_CA,
            'notes'              => $request->notes ?? $userService->notes,
            'submitted_to_ca_at' => now(),
        ]);

        return $this->successResponse(
            new AccountantServiceResource($userService->load(['user', 'service', 'requestDocuments'])),
            'Request submitted to CA successfully'
        );
    }

    /**
     * POST /accountant/service-requests/{id}/handle-revision
     * Respond to CA revision request and move back to document_collection.
     */
    public function handleRevision(HandleRevisionRequest $request, $id)
    {
        $userService = $this->findOwnedRequest($id, $request->user());

        if ($userService->status !== UserService::STATUS_REVISION_REQUESTED) {
            return $this->errorResponse(
                "Revision handling is only allowed when status is 'revision_requested'. Current status: '{$userService->status}'.",
                422
            );
        }

        $userService->update([
            'status'             => UserService::STATUS_DOCUMENT_COLLECTION,
            'notes'              => $request->notes,
            'submitted_to_ca_at' => null, // reset so accountant must re-submit
        ]);

        return $this->successResponse(
            new AccountantServiceResource($userService->load(['user', 'service', 'requestDocuments'])),
            'Revision acknowledged. Please re-upload documents and submit again.'
        );
    }

    // ── Private Helpers ───────────────────────────────────────────────────────

    /**
     * Find a UserService that belongs to one of the authenticated accountant's assigned users.
     * Aborts with 404/403 if not found or not owned.
     */
    private function findOwnedRequest($id, User $accountant): UserService
    {
        $assignedUserIds = User::where('accountant_id', $accountant->id)->pluck('id');

        $userService = UserService::find($id);

        if (!$userService) {
            abort(404, 'Service request not found.');
        }

        if (!$assignedUserIds->contains($userService->user_id)) {
            abort(403, 'You do not have permission to access this service request.');
        }

        return $userService;
    }
}
