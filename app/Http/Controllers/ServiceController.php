<?php

namespace App\Http\Controllers;

use App\Http\Requests\ApplyServiceRequest;
use App\Http\Requests\StoreCartRequest;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\UserServiceResource;
use App\Models\Service;
use App\Models\ServiceRequestDocument;
use App\Models\UserService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\ServiceAppliedMail;
use App\Mail\ServiceFinalizedMail;

class ServiceController extends Controller
{
    use ApiResponse;
    /**
     * Get service details with required documents.
     */
    public function getServiceDetails($slug)
    {
        $service = Service::where('slug', $slug)
            ->with(['category', 'documents'])
            ->first();
        
        if (!$service) {
            return $this->errorResponse('Service not found', 404, 'The requested service does not exist');
        }
        
        return $this->successResponse(new ServiceResource($service));
    }

    /**
     * Add service to cart.
     */
    public function addToCart(StoreCartRequest $request)
    {
        $user = $request->user();
        
        // Check if already in cart
        $existing = UserService::where('user_id', $user->id)
            ->where('service_id', $request->service_id)
            ->where('status', 'in_cart')
            ->first();

        if ($existing) {
            return $this->errorResponse('Service already in cart', 422);
        }

        $userService = UserService::create([
            'user_id' => $user->id,
            'service_id' => $request->service_id,
            'status' => 'in_cart',
        ]);

        return $this->successResponse(
            new UserServiceResource($userService->load('service')),
            'Service added to cart successfully'
        );
    }

    /**
     * Get user's cart.
     */
    public function getCart(Request $request)
    {
        $cart = UserService::where('user_id', $request->user()->id)
            ->where('status', 'in_cart')
            ->with(['service', 'service.category', 'service.documents'])
            ->get();

        return $this->successResponse(UserServiceResource::collection($cart));
    }

    /**
     * Remove from cart.
     */
    public function removeFromCart(Request $request, $id)
    {
        $userService = UserService::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('status', 'in_cart')
            ->firstOrFail();

        $userService->delete();

        return $this->successResponse(null, 'Service removed from cart');
    }

    /**
     * Apply for service (submit form and documents).
     */
    public function applyForService(ApplyServiceRequest $request)
    {
        $user = $request->user();
        $formData = $request->form_data;

        $scheduledDate = $formData['scheduled_date'] ?? null;
        $scheduledTime = $formData['scheduled_time'] ?? null;

        // Slot capacity check (max 10 users per service/date/time)
        $slotCount = UserService::where('service_id', $request->service_id)
            ->whereIn('status', ['applied', 'in_progress', 'completed'])
            ->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(form_data, '$.scheduled_date')) = ?", [$scheduledDate])
            ->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(form_data, '$.scheduled_time')) = ?", [$scheduledTime])
            ->count();

        if ($slotCount >= 10) {
            return $this->errorResponse('Selected slot is full. Please choose another time slot.', 422);
        }

        // Check if already applied
        $existing = UserService::where('user_id', $user->id)
            ->where('service_id', $request->service_id)
            ->whereIn('status', ['applied', 'in_progress', 'completed'])
            ->first();

        if ($existing) {
            return $this->errorResponse('You have already applied for this service', 422);
        }

        // Handle file uploads
        $uploadedDocuments = [];
        if ($request->hasFile('documents')) {
            foreach ($request->file('documents') as $key => $file) {
                $path = $file->store('service_documents/' . $user->id, 'public');
                $uploadedDocuments[$key] = $path;
            }
        }

        // Update or create user service
        $userService = UserService::updateOrCreate(
            [
                'user_id' => $user->id,
                'service_id' => $request->service_id,
                'status' => 'in_cart'
            ],
            [
                'status' => 'applied',
                'form_data' => $formData,
                'documents' => $uploadedDocuments,
                'notes' => $request->notes,
            ]
        );

        // Create enquiry for admin
        \App\Models\Enquiry::create([
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $formData['phone'] ?? null,
            'service' => $userService->service->name,
            'message' => $request->notes ?? 'Service application submitted',
            'status' => 'pending',
        ]);

        // Send Application Email
        try {
            Mail::to($user->email)->send(new ServiceAppliedMail($userService->load(['user', 'service'])));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send service application email: ' . $e->getMessage());
        }

        return $this->successResponse(
            new UserServiceResource($userService->load('service')),
            'Service application submitted successfully'
        );
    }

    /**
     * Immediately add service to user's applied services (like e-commerce add to cart).
     */
    public function addToMyServices(StoreCartRequest $request)
    {
        $user = $request->user();

        // Get previous applications history for this service
        $previousApplications = UserService::where('user_id', $user->id)
            ->where('service_id', $request->service_id)
            ->whereIn('status', ['applied', 'in_progress', 'completed'])
            ->with(['service', 'service.category'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Create new user service record (allow duplicates)
        $userService = UserService::create([
            'user_id' => $user->id,
            'service_id' => $request->service_id,
            'status' => 'applied',
            'form_data' => [],
            'documents' => [],
        ]);

        // Create enquiry for admin
        $service = Service::find($request->service_id);
        \App\Models\Enquiry::create([
            'name' => $user->name,
            'email' => $user->email,
            'phone' => null,
            'service' => $service->name,
            'message' => 'User added service to their account',
            'status' => 'pending',
        ]);

        // Send Application Email
        try {
            Mail::to($user->email)->send(new ServiceAppliedMail($userService->load(['user', 'service'])));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send service addition email: ' . $e->getMessage());
        }

        return $this->successResponse([
            'service' => new UserServiceResource($userService->load('service', 'service.category')),
            'previous_applications' => UserServiceResource::collection($previousApplications)
        ], 'Service added to your services successfully');
    }

    /**
     * Get user's applied services.
     */
    public function getMyServices(Request $request)
    {
        $services = UserService::where('user_id', $request->user()->id)
            ->where('status', '!=', UserService::STATUS_IN_CART)
            ->with(['service', 'service.category', 'requestDocuments', 'requestDocuments.uploadedBy'])
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->successResponse(UserServiceResource::collection($services));
    }

    /**
     * Get all service enquiries for admin.
     */
    public function getServiceEnquiries(Request $request)
    {
        $enquiries = UserService::with(['user', 'service', 'service.category', 'requestDocuments', 'requestDocuments.uploadedBy'])
            ->where('status', '!=', UserService::STATUS_IN_CART)
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->successResponse(UserServiceResource::collection($enquiries));
    }

    /**
     * Update service application status.
     */
    public function updateApplicationStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:submitted_to_ca,under_review,revision_requested,completed,cancelled,applied,in_progress',
            'revision_notes' => 'nullable|string|max:2000',
            'ca_notes' => 'nullable|string|max:2000',
        ]);

        $userService = UserService::findOrFail($id);

        $nextStatus = $request->status;

        $legacyTransitions = [
            UserService::STATUS_APPLIED => [UserService::STATUS_IN_PROGRESS, UserService::STATUS_COMPLETED, UserService::STATUS_CANCELLED],
            UserService::STATUS_IN_PROGRESS => [UserService::STATUS_COMPLETED, UserService::STATUS_CANCELLED],
        ];

        $isAdminTransitionValid = $userService->canTransitionTo($nextStatus, 'admin');
        $isLegacyTransitionValid = in_array($nextStatus, $legacyTransitions[$userService->status] ?? [], true);

        if (!$isAdminTransitionValid && !$isLegacyTransitionValid) {
            return $this->errorResponse(
                "Invalid status transition from '{$userService->status}' to '{$nextStatus}'.",
                422
            );
        }

        if ($nextStatus === UserService::STATUS_REVISION_REQUESTED && !$request->filled('revision_notes')) {
            return $this->errorResponse('Revision notes are required when requesting revision.', 422);
        }

        $userService->status = $nextStatus;

        if ($request->filled('revision_notes')) {
            $userService->revision_notes = $request->revision_notes;
        }

        if ($request->filled('ca_notes')) {
            $userService->ca_notes = $request->ca_notes;
        }

        $userService->save();

        // Send Finalized Email if status is completed
        if ($nextStatus === UserService::STATUS_COMPLETED) {
            try {
                Mail::to($userService->user->email)->send(new ServiceFinalizedMail($userService->load(['user', 'service'])));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to send service finalized email: ' . $e->getMessage());
            }
        }

        return $this->successResponse(
            new UserServiceResource($userService->load(['user', 'service', 'service.category', 'requestDocuments', 'requestDocuments.uploadedBy'])),
            'Application status updated successfully'
        );
    }

    /**
     * List all accountant-uploaded documents for a service application.
     */
    public function getApplicationDocuments(Request $request, $id)
    {
        $userService = UserService::with(['requestDocuments.uploadedBy'])->findOrFail($id);

        $documents = $userService->requestDocuments
            ->sortBy([['document_type', 'asc'], ['version', 'desc']])
            ->values()
            ->map(function ($doc) {
                return [
                    'id' => $doc->id,
                    'document_type' => $doc->document_type,
                    'file_name' => $doc->file_name,
                    'file_url' => $doc->file_url,
                    'file_size' => $doc->file_size,
                    'mime_type' => $doc->mime_type,
                    'version' => $doc->version,
                    'status' => $doc->status,
                    'notes' => $doc->notes,
                    'uploaded_by' => $doc->relationLoaded('uploadedBy') && $doc->uploadedBy
                        ? ['id' => $doc->uploadedBy->id, 'name' => $doc->uploadedBy->name]
                        : null,
                    'uploaded_at' => optional($doc->created_at)->toISOString(),
                ];
            });

        return $this->successResponse($documents, 'Documents fetched successfully');
    }

    /**
     * Approve or reject a specific accountant document.
     */
    public function updateApplicationDocumentStatus(Request $request, $id, $docId)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending',
            'notes' => 'nullable|string|max:500',
            'revision_notes' => 'nullable|string|max:2000',
        ]);

        $userService = UserService::findOrFail($id);
        $doc = ServiceRequestDocument::where('id', $docId)
            ->where('user_service_id', $userService->id)
            ->firstOrFail();

        $doc->status = $request->status;
        if ($request->has('notes')) {
            $doc->notes = $request->notes;
        }
        $doc->save();

        if ($request->status === 'rejected') {
            if ($userService->status !== UserService::STATUS_REVISION_REQUESTED) {
                $userService->status = UserService::STATUS_REVISION_REQUESTED;
            }
            if ($request->filled('revision_notes')) {
                $userService->revision_notes = $request->revision_notes;
            }
            $userService->save();
        }

        if ($request->status === 'approved' && $userService->status === UserService::STATUS_SUBMITTED_TO_CA) {
            $userService->status = UserService::STATUS_UNDER_REVIEW;
            $userService->save();
        }

        return $this->successResponse([
            'id' => $doc->id,
            'status' => $doc->status,
            'notes' => $doc->notes,
        ], 'Document status updated successfully');
    }

    /**
     * Delete user's service application.
     */
    public function deleteMyService(Request $request, $id)
    {
        $userService = UserService::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $userService->delete();

        return $this->successResponse(null, 'Service removed successfully');
    }

    /**
     * Get slot availability by service and date.
     */
    public function getSlotAvailability(Request $request)
    {
        $validated = $request->validate([
            'service_id' => 'required|exists:services,id',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
        ]);

        $serviceId = $validated['service_id'];
        $date = $validated['date'];

        $timeSlots = [];
        for ($hour = 10; $hour < 22; $hour++) {
            $timeSlots[] = sprintf('%02d:00', $hour);
            $timeSlots[] = sprintf('%02d:30', $hour);
        }
        $timeSlots[] = '22:00';

        $bookings = UserService::where('service_id', $serviceId)
            ->whereIn('status', ['applied', 'in_progress', 'completed'])
            ->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(form_data, '$.scheduled_date')) = ?", [$date])
            ->selectRaw("JSON_UNQUOTE(JSON_EXTRACT(form_data, '$.scheduled_time')) as scheduled_time, COUNT(*) as booked_count")
            ->groupBy('scheduled_time')
            ->pluck('booked_count', 'scheduled_time')
            ->toArray();

        $availability = collect($timeSlots)->map(function ($slot) use ($bookings) {
            $booked = (int)($bookings[$slot] ?? 0);
            return [
                'time' => $slot,
                'booked' => $booked,
                'remaining' => max(0, 10 - $booked),
                'is_full' => $booked >= 10,
            ];
        })->values();

        return $this->successResponse($availability, 'Slot availability fetched successfully');
    }
}
