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
        Schema::table('character_skill', function (Blueprint $table) {
            $table->string('source')->nullable()->after('is_proficient');
            $table->boolean('expertise')->default(false)->after('source');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('character_skill', function (Blueprint $table) {
            $table->dropColumn(['source', 'expertise']);
        });
    }
};
