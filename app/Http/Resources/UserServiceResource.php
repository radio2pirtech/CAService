<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserServiceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'service_id' => $this->service_id,
            'user'       => new UserResource($this->whenLoaded('user')),
            'service'    => new ServiceResource($this->whenLoaded('service')),
            'status'     => $this->status,
            'form_data'  => $this->form_data,
            'documents'  => $this->documents,
            'request_documents' => $this->whenLoaded('requestDocuments', function () {
                return $this->requestDocuments->map(function ($doc) {
                    return [
                        'id' => $doc->id,
                        'document_type' => $doc->document_type,
                        'file_name' => $doc->file_name,
                        'file_url' => $doc->file_url,
                        'file_size' => $doc->file_size,
                        'mime_type' => $doc->mime_type,
                        'version' => $doc->version,
                        'status' => $doc->status,
                        'notes' => $doc->notes,
                        'uploaded_by' => $doc->relationLoaded('uploadedBy') && $doc->uploadedBy
                            ? ['id' => $doc->uploadedBy->id, 'name' => $doc->uploadedBy->name]
                            : null,
                        'uploaded_at' => optional($doc->created_at)->toISOString(),
                    ];
                });
            }),
            'amount'     => $this->amount,
            'notes'      => $this->notes,
            'revision_notes' => $this->revision_notes,
            'ca_notes' => $this->ca_notes,
            'submitted_to_ca_at' => optional($this->submitted_to_ca_at)->toISOString(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
