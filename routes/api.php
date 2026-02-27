<?php

use App\Http\Controllers\AccountantController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ServiceCategoryController;
use App\Http\Controllers\ServiceController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ── Public Routes ─────────────────────────────────────────────────────────────
Route::get('/services', [ServiceCategoryController::class, 'index']);
Route::post('/enquiries', [App\Http\Controllers\EnquiryController::class, 'store'])->middleware('throttle:30,1');

// ── Auth Routes ───────────────────────────────────────────────────────────────
Route::prefix('user')->group(function () {
    Route::post('/register',         [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login',            [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/send-login-otp',   [AuthController::class, 'sendLoginOtp'])->middleware('throttle:5,1');
    Route::post('/login-with-mobile',[AuthController::class, 'loginWithMobile'])->middleware('throttle:10,1');
    Route::post('/send-otp',  [App\Http\Controllers\OtpVerificationController::class, 'sendOtp'])->middleware('throttle:5,1');
    Route::post('/verify-otp',[App\Http\Controllers\OtpVerificationController::class, 'verifyOtp'])->middleware('throttle:10,1');
});

// ── Authenticated Routes ──────────────────────────────────────────────────────
Route::middleware('auth:api')->group(function () {

    // Current user
    Route::get('/user', function (Request $request) {
        $user = $request->user()->load('regionalManager');
        return new UserResource($user);
    });
    Route::put('/user/profile',          [UserController::class, 'updateProfile']);
    Route::post('/user/change-password', [UserController::class, 'changePassword']);
    Route::post('/user/logout',          [AuthController::class, 'logout']);

    // Service Cart & Application Routes
    // NOTE: specific routes must come BEFORE the wildcard /service/{slug} route
    Route::get('/service/my-services',         [ServiceController::class, 'getMyServices']);
    Route::post('/service/my-services/add',    [ServiceController::class, 'addToMyServices']);
    Route::delete('/service/my-services/{id}', [ServiceController::class, 'deleteMyService']);
    Route::post('/service/cart/add',           [ServiceController::class, 'addToCart']);
    Route::get('/service/cart',                [ServiceController::class, 'getCart']);
    Route::delete('/service/cart/{id}',        [ServiceController::class, 'removeFromCart']);
    Route::get('/service/slot-availability',   [ServiceController::class, 'getSlotAvailability']);
    Route::post('/service/apply',              [ServiceController::class, 'applyForService']);

    // Payment Routes
    Route::post('/payments/razorpay/order',        [PaymentController::class, 'createOrder']);
    Route::post('/payments/razorpay/order-single', [PaymentController::class, 'createSingleOrder']);
    Route::post('/payments/razorpay/verify',       [PaymentController::class, 'verifyPayment']);
    Route::get('/payments/my-orders',              [PaymentController::class, 'myOrders']);

    // ── Accountant Routes ─────────────────────────────────────────────────────
    Route::middleware('accountant')->prefix('accountant')->group(function () {
        // Assigned users
        Route::get('users', [AccountantController::class, 'getAssignedUsers']);

        // Service requests
        Route::get('service-requests',               [AccountantController::class, 'index']);
        Route::post('service-requests',              [AccountantController::class, 'store']);
        Route::get('service-requests/{id}',          [AccountantController::class, 'show']);
        Route::patch('service-requests/{id}/status', [AccountantController::class, 'updateStatus']);
        Route::delete('service-requests/{id}',       [AccountantController::class, 'cancel']);

        // Documents
        Route::get('service-requests/{id}/documents',  [AccountantController::class, 'listDocuments']);
        Route::post('service-requests/{id}/documents', [AccountantController::class, 'uploadDocuments']);
        Route::delete('documents/{docId}',             [AccountantController::class, 'deleteDocument']);

        // CA submission & revision
        Route::post('service-requests/{id}/submit-to-ca',    [AccountantController::class, 'submitToCa']);
        Route::post('service-requests/{id}/handle-revision', [AccountantController::class, 'handleRevision']);
    });

    // ── Super Admin Routes ────────────────────────────────────────────────────
    Route::middleware('super_admin')->prefix('admin')->group(function () {
        // User Management
        Route::get('users',                      [AdminController::class, 'index']);
        Route::get('rms',                        [AdminController::class, 'getRMs']);
        Route::get('accountants',                [AdminController::class, 'getAccountants']);
        Route::post('users/store',               [AdminController::class, 'storeUser']);
        Route::delete('users/{id}',              [AdminController::class, 'deleteUser']);
        Route::post('users/assign-rm',           [AdminController::class, 'assignRM']);
        Route::post('users/assign-accountant',   [AdminController::class, 'assignAccountant']);
        Route::post('users/update-role/{id}',    [AdminController::class, 'updateRole']);

        // Category Management
        Route::get('categories',             [AdminController::class, 'getCategories']);
        Route::post('categories/store',      [AdminController::class, 'storeCategory']);
        Route::post('categories/update/{id}',[AdminController::class, 'updateCategory']);
        Route::delete('categories/{id}',     [AdminController::class, 'deleteCategory']);

        // Service Management
        Route::get('services',              [AdminController::class, 'getServices']);
        Route::get('services/{id}',         [AdminController::class, 'getService']);
        Route::post('services/store',       [AdminController::class, 'storeService']);
        Route::post('services/update/{id}', [AdminController::class, 'updateService']);
        Route::delete('services/{id}',      [AdminController::class, 'deleteService']);

        // Enquiry Management
        Route::get('enquiries',                      [AdminController::class, 'getEnquiries']);
        Route::post('enquiries/update-status/{id}',  [AdminController::class, 'updateEnquiryStatus']);
        Route::delete('enquiries/{id}',              [AdminController::class, 'deleteEnquiry']);
        Route::post('users/send-email',              [AdminController::class, 'sendManualEmail']);

        // Service Applications (admin manages CA-side statuses)
        Route::get('service-applications',            [ServiceController::class, 'getServiceEnquiries']);
        Route::post('service-applications/{id}/status',[ServiceController::class, 'updateApplicationStatus']);
        Route::get('service-applications/{id}/documents', [ServiceController::class, 'getApplicationDocuments']);
        Route::patch('service-applications/{id}/documents/{docId}/status', [ServiceController::class, 'updateApplicationDocumentStatus']);
    });
});

// ── Public Service Detail Route ───────────────────────────────────────────────
// Must be AFTER specific /service/* routes to avoid wildcard conflicts
Route::get('/service/{slug}', [ServiceController::class, 'getServiceDetails']);
