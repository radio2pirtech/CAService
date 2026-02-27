<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LoginRequest;
use Illuminate\Http\Request;
use App\Http\Resources\UserResource;
use Twilio\Rest\Client;
use App\Traits\ApiResponse;
use App\Models\User;
use App\Mail\WelcomeMail;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    use ApiResponse;

    /**
     * Send OTP for login (without prior registration check).
     */
    public function sendLoginOtp(Request $request)
    {
        $request->validate([
            'mobile_number' => 'required|string',
        ]);

        // Normalize mobile number - remove any non-digit characters except leading +
        $normalizedMobile = $request->mobile_number;
        // Remove + and any other characters, keep only digits
        $digitsOnly = preg_replace('/[^0-9]/', '', $normalizedMobile);
        
        // Get last 10 digits for caching (always needed)
        $last10 = substr($digitsOnly, -10);
        
        // If it starts with 91 (India) and has 12 digits, it's +91 format
        // If it has 10 digits starting with 6-9, it's local format
        // Try to find the user with different formats
        $user = null;
        
        // Try exact match first
        $user = User::where('mobile_number', $request->mobile_number)->first();
        
        if (!$user) {
            // Try with last 10 digits (handles +91 prefix)
            $user = User::where('mobile_number', 'like', '%' . $last10)->first();
        }
        
        if (!$user) {
            return $this->errorResponse('No account found with this mobile number. Please register first.', 404);
        }

        // Store OTP with the normalized mobile (last 10 digits)
        $otpKey = 'otp_mobile_' . $last10;
        
        // Generate random 6-digit OTP
        $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        
        try {
            // Send real SMS via Twilio
            $twilioSid = config('services.twilio.sid');
            $twilioToken = config('services.twilio.token');
            $twilioNumber = config('services.twilio.number');
            
            $client = new Client($twilioSid, $twilioToken);
            
            // Format phone number with country code
            // $digitsOnly contains the full number with country code (e.g., 919106035651)
            $phoneDigits = preg_replace('/^0/', '', $digitsOnly); // Remove leading 0
            
            // Determine country code and phone number
            if (strlen($phoneDigits) >= 10) {
                // Try to determine country from phone number patterns
                // India: starts with 91 and 12 digits, or 10 digits starting with 6-9
                if (substr($phoneDigits, 0, 2) === '91' && strlen($phoneDigits) === 12) {
                    // Already has +91
                    $phoneWithCountry = '+' . $phoneDigits;
                } elseif (preg_match('/^[6-9]\d{9}$/', $phoneDigits)) {
                    // 10 digit Indian number
                    $phoneWithCountry = '+91' . $phoneDigits;
                } else {
                    // Other country - use as is with +
                    $phoneWithCountry = '+' . $phoneDigits;
                }
            } else {
                $phoneWithCountry = $request->mobile_number;
            }
            
            $client->messages->create(
                $phoneWithCountry,
                [
                    'from' => $twilioNumber,
                    'body' => "Your K P Chaudhary & Co. login code is: {$otp}. This code expires in 10 minutes."
                ]
            );
            
            Cache::put($otpKey, (string)$otp, now()->addMinutes(10));
            return $this->successResponse(null, 'OTP sent successfully to your mobile');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to send OTP: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Login with mobile number and OTP.
     */
    public function loginWithMobile(Request $request)
    {
        $request->validate([
            'mobile_number' => 'required|string',
            'otp' => 'required|string|size:6',
        ]);

        // Normalize mobile number
        $digitsOnly = preg_replace('/[^0-9]/', '', $request->mobile_number);
        $last10 = substr($digitsOnly, -10);
        
        // Verify OTP
        $otpKey = 'otp_mobile_' . $last10;
        $storedOtp = Cache::get($otpKey);
        
        if ((string)$request->otp !== (string)$storedOtp) {
            return $this->errorResponse('Invalid OTP', 400);
        }

        // Find user by mobile - try multiple formats
        $user = User::where('mobile_number', 'like', '%' . $last10)->first();
        
        if (!$user) {
            return $this->errorResponse('No account found with this mobile number. Please register first.', 404);
        }

        // Clear OTP after successful verification
        Cache::forget($otpKey);

        // Create token
        $token = $user->createToken('API Token')->accessToken;

        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Login successful');
    }

    public function register(RegisterRequest $request)
    {
        // Security Check: Ensure email and mobile were actually verified
        $emailVerified = Cache::get('verified_otp_email_' . $request->email);
        $mobileVerified = Cache::get('verified_otp_mobile_' . $request->mobile_number);

        if (!$emailVerified || !$mobileVerified) {
            return $this->errorResponse('Email or mobile number not verified. Please verify with OTP first.', 403);
        }

        $user = User::create([
            'name'               => $request->name,
            'email'              => $request->email,
            'mobile_number'      => $request->mobile_number,
            'password'           => bcrypt($request->password),
            'referral_code'      => $request->referral_code,
            'rm_id'              => $request->rm_id,
            'is_mobile_verified' => true, // Assuming verified by frontend OTP flow
        ]);

        // Send Welcome Email
        try {
            Mail::to($user->email)->send(new WelcomeMail($user));
        } catch (\Exception $e) {
            // Log error but don't fail registration
            \Illuminate\Support\Facades\Log::error('Failed to send welcome email: ' . $e->getMessage());
        }

        $token = $user->createToken('API Token')->accessToken;

        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Registration successful');
    }

    public function login(LoginRequest $request)
    {
        if (!Auth::attempt($request->only('email', 'password'))) {
            return $this->errorResponse('Invalid email or password', 401);
        }

        $user = User::find(Auth::id());
        $token = $user->createToken('API Token')->accessToken;

        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Login successful');
    }

    public function logout()
    {
        $user = Auth::user();
        
        if (!$user) {
            return $this->errorResponse('No authenticated user', 401);
        }

        $user->tokens->each(function ($token) {
            $token->revoke();
        });

        return $this->successResponse(null, 'Logged out successfully');
    }
}
