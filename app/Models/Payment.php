<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'user_id',
        'user_service_id',
        'paypal_order_id',
        'paypal_capture_id',
        'amount',
        'currency',
        'status',
        'notes',
    ];

    protected $casts = [
        'notes' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function userService()
    {
        return $this->belongsTo(UserService::class);
    }
}
