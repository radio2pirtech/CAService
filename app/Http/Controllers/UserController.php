<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Http\Resources\UserResource;
use App\Traits\ApiResponse;

class UserController extends Controller
{
    use ApiResponse;
    
    /**
     * Update user profile.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'name' => 'string|max:255',
            'email' => 'email|max:255|unique:users,email,' . $user->id,
            'mobile_number' => 'string|max:20',
            'address' => 'string|nullable',
            'city' => 'string|nullable',
            'state' => 'string|nullable',
            'pincode' => 'string|nullable',
        ]);
        
        $user->update($validated);
        
        return $this->successResponse(new UserResource($user), 'Profile updated successfully');
    }
    
    /**
     * Change user password.
     */
    public function changePassword(Request $request)
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);
        
        if (!Hash::check($validated['current_password'], $user->password)) {
            return $this->errorResponse('Current password is incorrect', 422);
        }
        
        $user->password = bcrypt($validated['new_password']);
        $user->save();
        
        return $this->successResponse(null, 'Password changed successfully');
    }
}