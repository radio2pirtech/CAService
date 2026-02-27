<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'service_category_id',
        'name',
        'slug',
        'short_description',
        'description',
        'long_description',
        'link',
        'price',
        'faqs',
        'pricing_plans',
        'required_documents_list',
        'extra_documents',
        'admin_notes',
    ];

    protected $casts = [
        'faqs' => 'array',
        'pricing_plans' => 'array',
        'required_documents_list' => 'array',
        'extra_documents' => 'array',
    ];

    public function category()
    {
        return $this->belongsTo(ServiceCategory::class, 'service_category_id');
    }

    public function documents()
    {
        return $this->hasMany(ServiceDocument::class);
    }

    public function userServices()
    {
        return $this->hasMany(UserService::class);
    }
}
