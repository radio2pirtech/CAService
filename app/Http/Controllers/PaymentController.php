<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Payment;
use App\Models\UserService;
use App\Traits\ApiResponse;
use Razorpay\Api\Api as RazorpayApi;
use Throwable;
use Illuminate\Support\Facades\Mail;
use App\Mail\ServicePurchasedMail;

class PaymentController extends Controller
{
    use ApiResponse;

    public function createOrder(Request $request)
    {
        $request->validate([
            'cart_item_ids' => 'required|array|min:1',
            'cart_item_ids.*' => 'integer|exists:user_services,id',
        ]);

        $user = $request->user();

        $cartItems = UserService::where('user_id', $user->id)
            ->whereIn('id', $request->cart_item_ids)
            ->where('status', 'in_cart')
            ->with('service')
            ->get();

        if ($cartItems->isEmpty()) {
            return $this->errorResponse('Cart items not found', 404);
        }

        $basePrice = $cartItems->sum(function ($item) {
            return $item->service?->price ?? 0;
        });
        
        // Add 18% GST to the base price
        $gstRate = 0.18;
        $gstAmount = $basePrice * $gstRate;
        $amountInr = $basePrice + $gstAmount;

        if ($amountInr <= 0) {
            return $this->errorResponse('Invalid cart amount', 422);
        }

        $amount = max($amountInr, 0.01);

        $razorpay = new RazorpayApi(
            config('services.razorpay.key_id'),
            config('services.razorpay.key_secret')
        );

        $order = $razorpay->order->create([
            'amount' => (int) round($amount * 100),
            'currency' => 'INR',
            'receipt' => 'cart_' . $user->id,
            'notes' => [
                'user_id' => $user->id,
                'cart_item_ids' => $cartItems->pluck('id')->all(),
            ],
        ]);

        if (!isset($order['id'])) {
            return $this->errorResponse('Failed to create Razorpay order', 422, $order);
        }

        $payment = Payment::create([
            'user_id' => $user->id,
            'amount' => $amountInr,
            'currency' => 'INR',
            'status' => 'created',
            'paypal_order_id' => $order['id'],
            'notes' => [
                'cart_item_ids' => $cartItems->pluck('id')->all(),
            ],
        ]);

        return $this->successResponse([
            'payment_id' => $payment->id,
            'razorpay_order_id' => $order['id'],
            'amount' => $amount,
            'currency' => 'INR',
            'key_id' => config('services.razorpay.key_id'),
        ], 'Razorpay order created');
    }

    public function createSingleOrder(Request $request)
    {
        $request->validate([
            'user_service_id' => 'required|integer|exists:user_services,id',
        ]);

        $user = $request->user();

        $userService = UserService::where('user_id', $user->id)
            ->where('id', $request->user_service_id)
            ->with('service')
            ->firstOrFail();

        $basePrice = $userService->service?->price ?? 0;
        
        // Add 18% GST to the base price
        $gstRate = 0.18;
        $gstAmount = $basePrice * $gstRate;
        $amountInr = $basePrice + $gstAmount;

        if ($amountInr <= 0) {
            return $this->errorResponse('Invalid service amount', 422);
        }

        $amount = max($amountInr, 0.01);

        $razorpay = new RazorpayApi(
            config('services.razorpay.key_id'),
            config('services.razorpay.key_secret')
        );

        $order = $razorpay->order->create([
            'amount' => (int) round($amount * 100),
            'currency' => 'INR',
            'receipt' => 'service_' . $userService->id,
            'notes' => [
                'user_id' => $user->id,
                'user_service_id' => $userService->id,
            ],
        ]);

        if (!isset($order['id'])) {
            return $this->errorResponse('Failed to create Razorpay order', 422, $order);
        }

        $payment = Payment::create([
            'user_id' => $user->id,
            'user_service_id' => $userService->id,
            'amount' => $amountInr,
            'currency' => 'INR',
            'status' => 'created',
            'paypal_order_id' => $order['id'],
            'notes' => [
                'cart_item_ids' => [$userService->id],
            ],
        ]);

        return $this->successResponse([
            'payment_id' => $payment->id,
            'razorpay_order_id' => $order['id'],
            'amount' => $amount,
            'currency' => 'INR',
            'key_id' => config('services.razorpay.key_id'),
        ], 'Razorpay order created');
    }

    public function verifyPayment(Request $request)
    {
        $request->validate([
            'payment_id' => 'required|exists:payments,id',
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        $payment = Payment::where('id', $request->payment_id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $razorpay = new RazorpayApi(
            config('services.razorpay.key_id'),
            config('services.razorpay.key_secret')
        );

        try {
            $razorpay->utility->verifyPaymentSignature([
                'razorpay_order_id' => $request->razorpay_order_id,
                'razorpay_payment_id' => $request->razorpay_payment_id,
                'razorpay_signature' => $request->razorpay_signature,
            ]);
        } catch (Throwable $exception) {
            $payment->update([
                'status' => 'failed',
            ]);

            return $this->errorResponse('Payment signature verification failed', 422, [
                'error' => $exception->getMessage(),
            ]);
        }

        $payment->update([
            'status' => 'paid',
            'paypal_order_id' => $request->razorpay_order_id,
            'paypal_capture_id' => $request->razorpay_payment_id,
        ]);

        $cartItemIds = collect($payment->notes['cart_item_ids'] ?? []);

        if ($cartItemIds->isNotEmpty()) {
            $query = UserService::where('user_id', $payment->user_id)
                ->whereIn('id', $cartItemIds);

            if ($payment->user_service_id) {
                $query->whereIn('status', ['applied', 'in_progress', 'completed', 'in_cart']);
            } else {
                $query->where('status', 'in_cart');
            }

            $query->update([
                'status' => 'paid',
                'amount' => $payment->amount,
            ]);

            // Send Purchase Confirmation Email
            try {
                $paidItems = UserService::whereIn('id', $cartItemIds)->with('service')->get();
                foreach ($paidItems as $item) {
                    if ($item->service) {
                        Mail::to($payment->user->email)->send(new ServicePurchasedMail(
                            $payment->user,
                            $item->service,
                            $item->amount,
                            $payment->paypal_capture_id ?? $payment->paypal_order_id
                        ));
                    }
                }
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to send purchase confirmation email: ' . $e->getMessage());
            }
        }

        $payment->load('user');

        return $this->successResponse($payment, 'Payment verified successfully');
    }

    public function paymentSuccess(Request $request)
    {
        $paymentId = $request->query('payment_id');

        if (!$paymentId) {
            return redirect()->to($this->frontendRedirectUrl('error', 'Missing payment id.'));
        }

        $payment = Payment::find($paymentId);

        if (!$payment) {
            return redirect()->to($this->frontendRedirectUrl('error', 'Payment record not found.'));
        }

        return redirect()->to($this->frontendRedirectUrl('success', 'Payment completed successfully.', [
            'payment_id' => $payment->id,
        ]));
    }

    public function paymentCancel()
    {
        return redirect()->to($this->frontendRedirectUrl('cancelled', 'Payment was cancelled by the user.'));
    }

    public function myOrders(Request $request)
    {
        $user = $request->user();

        $payments = Payment::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        $serviceIds = $payments
            ->flatMap(function (Payment $payment) {
                return $payment->notes['cart_item_ids'] ?? [];
            })
            ->unique()
            ->values();

        $servicesById = UserService::with('service')
            ->whereIn('id', $serviceIds)
            ->get()
            ->keyBy('id');

        $orders = $payments->map(function (Payment $payment) use ($servicesById) {
            $cartItemIds = collect($payment->notes['cart_item_ids'] ?? []);
            $serviceNames = $cartItemIds
                ->map(fn ($id) => $servicesById[$id]->service->name ?? null)
                ->filter()
                ->values();

            return [
                'id' => $payment->id,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'status' => $payment->status,
                'created_at' => $payment->created_at,
                'razorpay_order_id' => $payment->paypal_order_id,
                'razorpay_payment_id' => $payment->paypal_capture_id,
                'service_names' => $serviceNames,
            ];
        });

        return $this->successResponse($orders, 'Orders fetched successfully');
    }

    private function frontendRedirectUrl(string $status, string $message, array $extra = []): string
    {
        $baseUrl = rtrim(config('app.url'), '/') . '/payment-success';

        return $baseUrl . '?' . http_build_query(array_merge([
            'status' => $status,
            'message' => $message,
        ], $extra));
    }
}
