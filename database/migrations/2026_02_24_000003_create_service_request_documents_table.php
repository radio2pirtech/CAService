<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_request_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_service_id')->constrained('user_services')->onDelete('cascade');
            $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
            $table->string('document_type');           // e.g. "pan_card", "gst_certificate"
            $table->string('file_path');               // storage path
            $table->string('file_name');               // original filename
            $table->unsignedInteger('file_size');      // bytes
            $table->string('mime_type');
            $table->tinyInteger('version')->default(1); // increments on re-upload after revision
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('user_service_id');
            $table->index(['user_service_id', 'document_type', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_request_documents');
    }
};
