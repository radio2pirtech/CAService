<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\SendOtpRequest;
use App\Http\Requests\VerifyOtpRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use App\Mail\RegisterOtpMail;
use App\Traits\ApiResponse;
use Twilio\Rest\Client;

class OtpVerificationController extends Controller
{
    use ApiResponse;
    /**
     * Send OTP to email or mobile.
     * (Currently mocked for demonstration)
     */
    public function sendOtp(SendOtpRequest $request)
    {
        if ($request->type === 'mobile') {
            try {
                // Generate random 6-digit OTP
                $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
                
                // Send real SMS via Twilio
                $twilioSid = config('services.twilio.sid');
                $twilioToken = config('services.twilio.token');
                $twilioNumber = config('services.twilio.number');
                
                $client = new Client($twilioSid, $twilioToken);
                
                // Format phone number: ensure it has country code +91 for India
                // $request->value comes as +91XXXXXXXXXX or 91XXXXXXXXXX
                $phoneDigits = preg_replace('/[^0-9]/', '', $request->value);
                
                // If starts with 91 and has 12 digits, already has country code
                // If has 10 digits, add +91
                if (strlen($phoneDigits) === 10 && preg_match('/^[6-9]\d{9}$/', $phoneDigits)) {
                    $phoneWithCountry = '+91' . $phoneDigits;
                } elseif (strlen($phoneDigits) === 12 && substr($phoneDigits, 0, 2) === '91') {
                    $phoneWithCountry = '+' . $phoneDigits;
                } else {
                    $phoneWithCountry = $request->value; // Use as-is if already formatted
                }
                
                $client->messages->create(
                    $phoneWithCountry,
                    [
                        'from' => $twilioNumber,
                        'body' => "Your K P Chaudhary & Co. verification code is: {$otp}. This code expires in 10 minutes."
                    ]
                );
                
                // Store OTP in cache for verification
                Cache::put('otp_mobile_' . $request->value, (string)$otp, now()->addMinutes(10));
                
                return $this->successResponse(null, 'OTP sent successfully to your mobile');
            } catch (\Exception $e) {
                return $this->errorResponse('Failed to send SMS: ' . $e->getMessage(), 500);
            }
        } else {
            // Email OTP remains manual
            $otp = rand(100000, 999999);
            try {
                Mail::to($request->value)->send(new RegisterOtpMail($otp));
                Cache::put('otp_email_' . $request->value, (string)$otp, now()->addMinutes(10));
                
                return $this->successResponse([
                    'otp' => env('APP_DEBUG') ? $otp : null
                ], 'OTP sent successfully to ' . $request->value);
            } catch (\Exception $e) {
                return $this->errorResponse('Failed to send Email: ' . $e->getMessage(), 500);
            }
        }
    }

    /**
     * Verify the provided OTP.
     */
    public function verifyOtp(VerifyOtpRequest $request)
    {
        if ($request->type === 'mobile') {
            try {
                // Use mock OTP verification to avoid Twilio API errors
                $storedOtp = Cache::get('otp_mobile_' . $request->value);
                if ((string)$request->otp === (string)$storedOtp) {
                    Cache::forget('otp_mobile_' . $request->value);
                    Cache::put('verified_otp_mobile_' . $request->value, true, now()->addMinutes(10));
                    return $this->successResponse(null, 'OTP verified successfully (mock)');
                }
            } catch (\Exception $e) {
                return $this->errorResponse('Verification failed: ' . $e->getMessage(), 500);
            }
        } else {
            // Email OTP verification
            $storedOtp = Cache::get('otp_email_' . $request->value);
            if ((string)$request->otp === (string)$storedOtp) {
                Cache::forget('otp_email_' . $request->value);
                Cache::put('verified_otp_email_' . $request->value, true, now()->addMinutes(10));
                return $this->successResponse(null, 'OTP verified successfully');
            }
        }

        return $this->errorResponse('Invalid OTP', 400);
    }
}
