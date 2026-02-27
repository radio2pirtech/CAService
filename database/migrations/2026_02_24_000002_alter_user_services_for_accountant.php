<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_services', function (Blueprint $table) {
            // Assign which accountant manages this request
            $table->foreignId('accountant_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
            // CA revision notes sent back to accountant
            $table->text('revision_notes')->nullable()->after('notes');
            // CA's final notes on completion/rejection
            $table->text('ca_notes')->nullable()->after('revision_notes');
            // Timestamp when accountant submitted to CA
            $table->timestamp('submitted_to_ca_at')->nullable()->after('ca_notes');
        });

        // Expand status enum to include new accountant workflow statuses
        DB::statement("ALTER TABLE user_services MODIFY COLUMN status ENUM(
            'in_cart',
            'pending',
            'document_collection',
            'submitted_to_ca',
            'under_review',
            'revision_requested',
            'paid',
            'applied',
            'in_progress',
            'completed',
            'cancelled'
        ) NOT NULL DEFAULT 'in_cart'");
    }

    public function down(): void
    {
        Schema::table('user_services', function (Blueprint $table) {
            $table->dropForeign(['accountant_id']);
            $table->dropColumn(['accountant_id', 'revision_notes', 'ca_notes', 'submitted_to_ca_at']);
        });

        DB::statement("ALTER TABLE user_services MODIFY COLUMN status ENUM(
            'in_cart','paid','applied','in_progress','completed','cancelled'
        ) NOT NULL DEFAULT 'in_cart'");
    }
};
