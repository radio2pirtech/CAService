<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'                 => $this->id,
            'name'               => $this->name,
            'email'              => $this->email,
            'mobile_number'      => $this->mobile_number,
            'referral_code'      => $this->referral_code,
            'rm_id'              => $this->rm_id,
            'accountant_id'      => $this->accountant_id,
            'role'               => $this->role,
            'rm_unique_id'       => $this->rm_unique_id,
            'assigned_users_count' => $this->assigned_users_count,
            'assigned_accountant_users_count' => $this->assigned_accountant_users_count,
            'is_mobile_verified' => $this->is_mobile_verified,
            'address'            => $this->address,
            'city'               => $this->city,
            'state'              => $this->state,
            'pincode'            => $this->pincode,
            'created_at'         => $this->created_at,
            'updated_at'         => $this->updated_at,
            'assigned_users'     => $this->whenLoaded('assignedUsers', function () {
                return $this->assignedUsers->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'rm_id' => $user->rm_id,
                    ];
                })->values();
            }),
            'regional_manager'   => $this->whenLoaded('regionalManager', function () {
                $rm = $this->regionalManager;
                return $rm ? [
                    'id'            => $rm->id,
                    'name'          => $rm->name,
                    'email'         => $rm->email,
                    'mobile_number' => $rm->mobile_number,
                    'rm_unique_id'  => $rm->rm_unique_id,
                ] : null;
            }),
        ];
    }
}
