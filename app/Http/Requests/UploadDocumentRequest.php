<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'documents'             => 'required|array|min:1|max:10',
            'documents.*.file'      => 'required|file|max:10240|mimes:pdf,jpg,jpeg,png,docx,xlsx,csv',
            'documents.*.type'      => 'required|string|max:100',
            'documents.*.notes'     => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'documents.required'          => 'At least one document is required.',
            'documents.*.file.required'   => 'Each document must include a file.',
            'documents.*.file.max'        => 'Each file must not exceed 10 MB.',
            'documents.*.file.mimes'      => 'Allowed file types: PDF, JPG, PNG, DOCX, XLSX, CSV.',
            'documents.*.type.required'   => 'Each document must have a type label.',
        ];
    }
}
