<?php

namespace App\Http\Controllers;

use App\Http\Resources\EnquiryResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Models\ServiceCategory;
use App\Models\Service;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Mail;
use App\Mail\CustomNotificationMail;

class AdminController extends Controller
{
    use ApiResponse;
    /**
     * Get all users for Super Admin.
     */
    public function index()
    {
        $users = User::with('regionalManager')->get();
        return $this->successResponse(UserResource::collection($users));
    }

    /**
     * Get all Regional Managers with assigned users.
     */
    public function getRMs()
    {
        $rms = User::where('role', 'regional_manager')
            ->withCount('assignedUsers')
            ->with(['assignedUsers' => function($query) {
                $query->select('id', 'name', 'email', 'rm_id');
            }])
            ->get();
        return $this->successResponse(UserResource::collection($rms));
    }

    /**
     * Get all Accountants with their assigned user count.
     */
    public function getAccountants()
    {
        $accountantsQuery = User::where('role', 'accountant');

        if (Schema::hasColumn('users', 'accountant_id')) {
            $accountantsQuery
                ->withCount('assignedAccountantUsers')
                ->with(['assignedAccountantUsers' => function ($query) {
                    $query->select('id', 'name', 'email', 'accountant_id');
                }]);
        }

        $accountants = $accountantsQuery->get();
        return $this->successResponse(UserResource::collection($accountants));
    }

    /**
     * Create a new Admin or Relation Manager.
     */
    public function storeUser(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:admin,regional_manager,accountant,user',
            'rm_id' => 'nullable|exists:users,id'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'rm_id' => $request->rm_id,
        ];

        // Generate unique RM ID if role is regional_manager
        if ($request->role === 'regional_manager') {
            $data['rm_unique_id'] = 'RM' . str_pad(mt_rand(1, 99999), 5, '0', STR_PAD_LEFT);
        }

        $user = User::create($data);

        return $this->successResponse(new UserResource($user), 'User created successfully');
    }

    /**
     * Delete a user (Super Admin cannot be deleted).
     */
    public function deleteUser($id)
    {
        $user = User::findOrFail($id);
        
        // Prevent deletion of super admin
        if ($user->role === 'super_admin') {
            return $this->errorResponse('Cannot delete Super Admin', 403);
        }
        
        // Prevent deletion of Regional Manager if they have assigned users
        if ($user->role === 'regional_manager' && $user->assignedUsers()->count() > 0) {
            return $this->errorResponse('Cannot delete Regional Manager with assigned users. Please reassign users first.', 422);
        }
        
        $user->delete();
        return $this->successResponse(null, 'User deleted successfully');
    }

    /**
     * Assign a Regional Manager to a user (Admin/User).
     */
    public function assignRM(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'rm_id' => 'required|exists:users,id'
        ]);

        $user = User::findOrFail($request->user_id);
        $user->rm_id = $request->rm_id;
        $user->save();

        return $this->successResponse(new UserResource($user), 'Regional Manager assigned successfully');
    }

    /**
     * Assign an Accountant to a user.
     */
    public function assignAccountant(Request $request)
    {
        $request->validate([
            'user_id'       => 'required|exists:users,id',
            'accountant_id' => 'required|exists:users,id',
        ]);

        // Validate the target is actually an accountant
        $accountant = User::findOrFail($request->accountant_id);
        if ($accountant->role !== 'accountant') {
            return $this->errorResponse('The selected user is not an accountant.', 422);
        }

        $user = User::findOrFail($request->user_id);
        $user->accountant_id = $request->accountant_id;
        $user->save();

        return $this->successResponse(new UserResource($user), 'Accountant assigned successfully');
    }

    /**
     * Update user role.
     */
    public function updateRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|string|in:super_admin,admin,regional_manager,accountant,user',
        ]);

        $user = User::findOrFail($id);
        $user->role = $request->role;
        $user->save();

        return $this->successResponse(new UserResource($user), 'User role updated successfully');
    }

    // ==================== CATEGORY MANAGEMENT ====================

    /**
     * Get all service categories.
     */
    public function getCategories()
    {
        $categories = ServiceCategory::withCount('services')->get();
        return $this->successResponse($categories);
    }

    /**
     * Create a new service category.
     */
    public function storeCategory(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'description' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $category = ServiceCategory::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'icon' => $request->icon,
            'description' => $request->description,
        ]);

        return $this->successResponse($category, 'Category created successfully');
    }

    /**
     * Update a service category.
     */
    public function updateCategory(Request $request, $id)
    {
        $category = ServiceCategory::findOrFail($id);
        
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'description' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $category->update([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'icon' => $request->icon,
            'description' => $request->description,
        ]);

        return $this->successResponse($category, 'Category updated successfully');
    }

    /**
     * Delete a service category.
     */
    public function deleteCategory($id)
    {
        $category = ServiceCategory::findOrFail($id);
        
        // Check if category has services
        if ($category->services()->count() > 0) {
            return $this->errorResponse('Cannot delete category with existing services', 422);
        }
        
        $category->delete();
        return $this->successResponse(null, 'Category deleted successfully');
    }

    // ==================== SERVICE MANAGEMENT ====================

    /**
     * Get all services.
     */
    public function getServices()
    {
        $services = Service::with('category')->get();
        return $this->successResponse(ServiceResource::collection($services));
    }

    /**
     * Get a single service by ID.
     */
    public function getService($id)
    {
        $service = Service::with('category')->findOrFail($id);
        return $this->successResponse(new ServiceResource($service));
    }

    /**
     * Create a new service.
     */
    public function storeService(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'service_category_id' => 'required|exists:service_categories,id',
            'name' => 'required|string|max:255',
            'short_description' => 'nullable|string|max:150',
            'long_description' => 'nullable|string',
            'link' => 'nullable|string|max:255'
            ,'faqs' => 'nullable|array'
            ,'faqs.*.question' => 'required_with:faqs|string|max:500'
            ,'faqs.*.answer' => 'required_with:faqs|string'
            ,'pricing_plans' => 'nullable|array'
            ,'pricing_plans.*.name' => 'required_with:pricing_plans|string|max:100'
            ,'pricing_plans.*.price' => 'nullable|string|max:100'
            ,'pricing_plans.*.features' => 'nullable|array'
            ,'required_documents_list' => 'nullable|array'
            ,'required_documents_list.*.name' => 'required_with:required_documents_list|string|max:255'
            ,'required_documents_list.*.description' => 'nullable|string|max:1000'
            ,'required_documents_list.*.is_required' => 'nullable|boolean'
            ,'extra_documents' => 'nullable|array'
            ,'extra_documents.*.name' => 'required_with:extra_documents|string|max:255'
            ,'extra_documents.*.description' => 'nullable|string|max:1000'
            ,'admin_notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $service = Service::create([
            'service_category_id' => $request->service_category_id,
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'short_description' => $request->short_description,
            'long_description' => $request->long_description,
            'link' => $request->link,
            'faqs' => $request->faqs ?? [],
            'pricing_plans' => $request->pricing_plans ?? [],
            'required_documents_list' => $request->required_documents_list ?? [],
            'extra_documents' => $request->extra_documents ?? [],
            'admin_notes' => $request->admin_notes,
        ]);

        return $this->successResponse(new ServiceResource($service->load('category')), 'Service created successfully');
    }

    /**
     * Update a service.
     */
    public function updateService(Request $request, $id)
    {
        $service = Service::findOrFail($id);
        
        $validator = Validator::make($request->all(), [
            'service_category_id' => 'required|exists:service_categories,id',
            'name' => 'required|string|max:255',
            'short_description' => 'nullable|string|max:150',
            'long_description' => 'nullable|string',
            'link' => 'nullable|string|max:255'
            ,'faqs' => 'nullable|array'
            ,'faqs.*.question' => 'required_with:faqs|string|max:500'
            ,'faqs.*.answer' => 'required_with:faqs|string'
            ,'pricing_plans' => 'nullable|array'
            ,'pricing_plans.*.name' => 'required_with:pricing_plans|string|max:100'
            ,'pricing_plans.*.price' => 'nullable|string|max:100'
            ,'pricing_plans.*.features' => 'nullable|array'
            ,'required_documents_list' => 'nullable|array'
            ,'required_documents_list.*.name' => 'required_with:required_documents_list|string|max:255'
            ,'required_documents_list.*.description' => 'nullable|string|max:1000'
            ,'required_documents_list.*.is_required' => 'nullable|boolean'
            ,'extra_documents' => 'nullable|array'
            ,'extra_documents.*.name' => 'required_with:extra_documents|string|max:255'
            ,'extra_documents.*.description' => 'nullable|string|max:1000'
            ,'admin_notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $service->update([
            'service_category_id' => $request->service_category_id,
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'short_description' => $request->short_description,
            'long_description' => $request->long_description,
            'link' => $request->link,
            'faqs' => $request->faqs ?? [],
            'pricing_plans' => $request->pricing_plans ?? [],
            'required_documents_list' => $request->required_documents_list ?? [],
            'extra_documents' => $request->extra_documents ?? [],
            'admin_notes' => $request->admin_notes,
        ]);

        return $this->successResponse(new ServiceResource($service->load('category')), 'Service updated successfully');
    }

    /**
     * Delete a service.
     */
    public function deleteService($id)
    {
        $service = Service::findOrFail($id);
        $service->delete();
        return $this->successResponse(null, 'Service deleted successfully');
    }

    // ==================== ENQUIRY MANAGEMENT ====================

    /**
     * Get all enquiries.
     */
    public function getEnquiries()
    {
        $enquiries = \App\Models\Enquiry::latest()->get();
        return $this->successResponse(EnquiryResource::collection($enquiries));
    }

    /**
     * Update enquiry status.
     */
    public function updateEnquiryStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:pending,responded,closed'
        ]);

        $enquiry = \App\Models\Enquiry::findOrFail($id);
        $enquiry->status = $request->status;
        $enquiry->save();

        // Notify user if status is responded
        if ($request->status === 'responded') {
            try {
                // Find user by email if exists, otherwise create a pseudo-user object for the mailable
                $user = \App\Models\User::where('email', $enquiry->email)->first();
                if (!$user) {
                    $user = (object)[
                        'name' => $enquiry->name,
                        'email' => $enquiry->email
                    ];
                }
                
                Mail::to($enquiry->email)->send(new CustomNotificationMail(
                    $user, 
                    'Response to your enquiry: ' . $enquiry->service,
                    "Hello {$enquiry->name},\n\nWe have responded to your enquiry regarding '{$enquiry->service}'. Please check your dashboard or expect a call from our representative soon.\n\nThank you for reaching out to us."
                ));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to send enquiry response email: ' . $e->getMessage());
            }
        }

        return $this->successResponse(new EnquiryResource($enquiry), 'Enquiry status updated successfully');
    }

    /**
     * Delete an enquiry.
     */
    public function deleteEnquiry($id)
    {
        $enquiry = \App\Models\Enquiry::findOrFail($id);
        $enquiry->delete();
        return $this->successResponse(null, 'Enquiry deleted successfully');
    }

    /**
     * Send manual email to a user.
     */
    public function sendManualEmail(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        $user = User::findOrFail($request->user_id);

        try {
            Mail::to($user->email)->send(new CustomNotificationMail($user, $request->subject, $request->message));
            return $this->successResponse(null, 'Email sent successfully');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send manual email: ' . $e->getMessage());
            return $this->errorResponse('Failed to send email: ' . $e->getMessage(), 500);
        }
    }
}
