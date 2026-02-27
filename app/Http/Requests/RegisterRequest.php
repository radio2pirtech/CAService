<?php

namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Allow all
    }

    public function rules(): array
    {
        return [
            'name'                  => 'required|string|max:255',
            'email'                 => 'required|string|email|max:255|unique:users',
            'mobile_number'         => 'required|string|max:15|unique:users',
            'password'              => 'required|string|min:8|confirmed',
            'referral_code'         => 'nullable|string|max:50',
            'rm_id'                 => 'nullable|string|max:50',
        ];
    }
}
