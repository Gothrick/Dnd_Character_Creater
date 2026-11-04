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
        Schema::table('class_feature', function (Blueprint $table) {
            $table->boolean('grants_asi')->default(false)->after('level_required');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('class_feature', function (Blueprint $table) {
            $table->dropColumn('grants_asi');
        });
    }
};
