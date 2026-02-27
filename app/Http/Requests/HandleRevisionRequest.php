<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class HandleRevisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'notes' => 'required|string|max:2000',
        ];
    }

    public function messages(): array
    {
        return [
            'notes.required' => 'A response note is required when handling a revision request.',
        ];
    }
}
