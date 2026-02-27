<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
   use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'mobile_number',
        'referral_code',
        'role',
        'rm_unique_id',
        'rm_id',
        'accountant_id',
        'address',
        'city',
        'state',
        'pincode',
    ];

    /**
     * Get the Regional Manager for the user.
     */
    public function regionalManager()
    {
        return $this->belongsTo(User::class, 'rm_id');
    }

    /**
     * Get the users assigned to this Regional Manager.
     */
    public function assignedUsers()
    {
        return $this->hasMany(User::class, 'rm_id');
    }

    /**
     * Check if user is Super Admin.
     */
    public function isSuperAdmin()
    {
        return $this->role === 'super_admin';
    }

    /**
     * Check if user is Admin.
     */
    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user is Regional Manager.
     */
    public function isRegionalManager()
    {
        return $this->role === 'regional_manager';
    }

    /**
     * Check if user is Accountant.
     */
    public function isAccountant()
    {
        return $this->role === 'accountant';
    }

    /**
     * Get the Accountant assigned to this user.
     */
    public function accountant()
    {
        return $this->belongsTo(User::class, 'accountant_id');
    }

    /**
     * Get the users assigned to this Accountant.
     */
    public function assignedAccountantUsers()
    {
        return $this->hasMany(User::class, 'accountant_id');
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_mobile_verified' => 'boolean',
        ];
    }
}
