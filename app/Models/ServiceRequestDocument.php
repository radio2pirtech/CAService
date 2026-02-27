<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceRequestDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_service_id',
        'uploaded_by',
        'document_type',
        'file_path',
        'file_name',
        'file_size',
        'mime_type',
        'version',
        'status',
        'notes',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'version'   => 'integer',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function userService()
    {
        return $this->belongsTo(UserService::class);
    }

    public function uploadedBy()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function getFileUrlAttribute(): string
    {
        return asset('storage/' . $this->file_path);
    }
}
