<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserService extends Model
{
    use HasFactory;

    // ── Status Constants ──────────────────────────────────────────────────────
    const STATUS_IN_CART            = 'in_cart';
    const STATUS_PENDING            = 'pending';
    const STATUS_DOCUMENT_COLLECTION = 'document_collection';
    const STATUS_SUBMITTED_TO_CA    = 'submitted_to_ca';
    const STATUS_UNDER_REVIEW       = 'under_review';
    const STATUS_REVISION_REQUESTED = 'revision_requested';
    const STATUS_PAID               = 'paid';
    const STATUS_APPLIED            = 'applied';
    const STATUS_IN_PROGRESS        = 'in_progress';
    const STATUS_COMPLETED          = 'completed';
    const STATUS_CANCELLED          = 'cancelled';

    /**
     * Valid transitions: [currentStatus => [allowedNextStatuses]]
     * Keyed by role that can perform the transition.
     */
    const ACCOUNTANT_TRANSITIONS = [
        self::STATUS_PENDING             => [self::STATUS_DOCUMENT_COLLECTION, self::STATUS_CANCELLED],
        self::STATUS_DOCUMENT_COLLECTION => [self::STATUS_SUBMITTED_TO_CA, self::STATUS_CANCELLED],
        self::STATUS_REVISION_REQUESTED  => [self::STATUS_DOCUMENT_COLLECTION],
    ];

    const ADMIN_TRANSITIONS = [
        self::STATUS_SUBMITTED_TO_CA     => [self::STATUS_UNDER_REVIEW, self::STATUS_CANCELLED],
        self::STATUS_UNDER_REVIEW        => [self::STATUS_REVISION_REQUESTED, self::STATUS_COMPLETED, self::STATUS_CANCELLED],
        // Legacy statuses
        self::STATUS_APPLIED             => [self::STATUS_IN_PROGRESS, self::STATUS_COMPLETED, self::STATUS_CANCELLED],
        self::STATUS_IN_PROGRESS         => [self::STATUS_COMPLETED, self::STATUS_CANCELLED],
    ];

    protected $fillable = [
        'user_id',
        'accountant_id',
        'service_id',
        'status',
        'form_data',
        'documents',
        'amount',
        'notes',
        'revision_notes',
        'ca_notes',
        'submitted_to_ca_at',
    ];

    protected $casts = [
        'form_data'          => 'array',
        'documents'          => 'array',
        'submitted_to_ca_at' => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function accountant()
    {
        return $this->belongsTo(User::class, 'accountant_id');
    }

    public function requestDocuments()
    {
        return $this->hasMany(ServiceRequestDocument::class, 'user_service_id');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function canTransitionTo(string $newStatus, string $role): bool
    {
        $map = $role === 'accountant' ? self::ACCOUNTANT_TRANSITIONS : self::ADMIN_TRANSITIONS;
        return in_array($newStatus, $map[$this->status] ?? []);
    }
}
