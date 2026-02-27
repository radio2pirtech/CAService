<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateServiceRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Middleware already enforces accountant role
    }

    public function rules(): array
    {
        return [
            'user_id'    => 'required|integer|exists:users,id',
            'service_id' => 'required|integer|exists:services,id',
            'notes'      => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.required'    => 'A user must be selected.',
            'user_id.exists'      => 'The selected user does not exist.',
            'service_id.required' => 'A service must be selected.',
            'service_id.exists'   => 'The selected service does not exist.',
        ];
    }
}
