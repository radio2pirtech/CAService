<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'service_category_id' => $this->service_category_id,
            'name'        => $this->name,
            'slug'        => $this->slug,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'long_description' => $this->long_description,
            'link' => $this->link,
            'price'       => $this->price,
            'faqs' => $this->faqs ?? [],
            'pricing_plans' => $this->pricing_plans ?? [],
            'required_documents_list' => $this->required_documents_list ?? [],
            'extra_documents' => $this->extra_documents ?? [],
            'admin_notes' => $this->admin_notes,
            'category'    => new CategoryListResponse($this->whenLoaded('category')),
            'documents'   => $this->whenLoaded('documents'),
            'created_at'  => $this->created_at,
            'updated_at'  => $this->updated_at,
        ];
    }
}
