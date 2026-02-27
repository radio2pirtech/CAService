<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Add accountant_id to users (who is their assigned accountant)
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('accountant_id')->nullable()->after('rm_id')->constrained('users')->nullOnDelete();
        });

        // Alter role column to include 'accountant'
        // MySQL: modify enum via raw SQL
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('user','regional_manager','admin','super_admin','accountant') NOT NULL DEFAULT 'user'");
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['accountant_id']);
            $table->dropColumn('accountant_id');
        });

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('user','regional_manager','admin','super_admin') NOT NULL DEFAULT 'user'");
    }
};
