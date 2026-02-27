<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ApplyServiceRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $formData = $this->input('form_data');

        if (is_string($formData)) {
            $decoded = json_decode($formData, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $this->merge(['form_data' => $decoded]);
            }
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'service_id' => 'required|exists:services,id',
            'form_data'  => 'required|array',
            'form_data.fullName' => 'required|string|max:255',
            'form_data.email' => 'required|email|max:255',
            'form_data.phone' => 'required|string|max:20',
            'form_data.address' => 'required|string|max:500',
            'form_data.city' => 'required|string|max:100',
            'form_data.state' => 'required|string|max:100',
            'form_data.pincode' => 'required|string|max:20',
            'form_data.scheduled_date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'form_data.scheduled_time' => ['required', 'regex:/^(?:10|11|12|13|14|15|16|17|18|19|20|21):(?:00|30)$|^22:00$/'],
            'documents'  => 'nullable|array',
            'notes'      => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'form_data.fullName.required' => 'Full name is required.',
            'form_data.email.required' => 'Email is required.',
            'form_data.phone.required' => 'Phone number is required.',
            'form_data.address.required' => 'Address is required.',
            'form_data.city.required' => 'City is required.',
            'form_data.state.required' => 'State is required.',
            'form_data.pincode.required' => 'Pincode is required.',
            'form_data.scheduled_date.required' => 'Scheduled date is required.',
            'form_data.scheduled_time.required' => 'Scheduled time is required.',
            'form_data.scheduled_time.regex' => 'Selected time slot is invalid.',
        ];
    }
}
