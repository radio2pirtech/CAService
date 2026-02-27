<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class AccountantServiceResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'                  => $this->id,
            'status'              => $this->status,
            'notes'               => $this->notes,
            'revision_notes'      => $this->revision_notes,
            'ca_notes'            => $this->ca_notes,
            'submitted_to_ca_at'  => $this->submitted_to_ca_at?->toISOString(),
            'amount'              => $this->amount,
            'created_at'          => $this->created_at->toISOString(),
            'updated_at'          => $this->updated_at->toISOString(),

            'user' => $this->whenLoaded('user', fn() => [
                'id'            => $this->user->id,
                'name'          => $this->user->name,
                'email'         => $this->user->email,
                'mobile_number' => $this->user->mobile_number,
                'city'          => $this->user->city,
                'state'         => $this->user->state,
            ]),

            'service' => $this->whenLoaded('service', fn() => [
                'id'       => $this->service->id,
                'name'     => $this->service->name,
                'slug'     => $this->service->slug,
                'price'    => $this->service->price ?? null,
                'category' => $this->whenLoaded('service', fn() => $this->service->relationLoaded('category')
                    ? ['id' => $this->service->category?->id, 'name' => $this->service->category?->name]
                    : null
                ),
            ]),

            'documents'       => $this->whenLoaded('requestDocuments', fn() =>
                $this->requestDocuments->map(fn($doc) => [
                    'id'            => $doc->id,
                    'document_type' => $doc->document_type,
                    'file_name'     => $doc->file_name,
                    'file_url'      => $doc->file_url,
                    'file_size'     => $doc->file_size,
                    'mime_type'     => $doc->mime_type,
                    'version'       => $doc->version,
                    'status'        => $doc->status,
                    'notes'         => $doc->notes,
                    'uploaded_by'   => $doc->relationLoaded('uploadedBy')
                        ? ['id' => $doc->uploadedBy->id, 'name' => $doc->uploadedBy->name]
                        : null,
                    'uploaded_at'   => $doc->created_at->toISOString(),
                ])
            ),

            'document_count' => $this->whenLoaded('requestDocuments', fn() => $this->requestDocuments->count()),
        ];
    }
}
