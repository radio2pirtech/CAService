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
        Schema::table('users', function (Blueprint $blueprint) {
            $blueprint->string('mobile_number')->unique()->after('email');
            $blueprint->string('referral_code')->nullable()->after('mobile_number');
            $blueprint->boolean('is_mobile_verified')->default(false)->after('referral_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $blueprint) {
            $blueprint->dropColumn(['mobile_number', 'referral_code', 'is_mobile_verified']);
        });
    }
};
