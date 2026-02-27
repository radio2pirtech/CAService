<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('short_description', 150)->nullable()->after('name');
            $table->longText('long_description')->nullable()->after('description');
            $table->json('faqs')->nullable()->after('long_description');
            $table->json('pricing_plans')->nullable()->after('faqs');
            $table->json('required_documents_list')->nullable()->after('pricing_plans');
            $table->json('extra_documents')->nullable()->after('required_documents_list');
            $table->text('admin_notes')->nullable()->after('extra_documents');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn([
                'short_description',
                'long_description',
                'faqs',
                'pricing_plans',
                'required_documents_list',
                'extra_documents',
                'admin_notes',
            ]);
        });
    }
};
