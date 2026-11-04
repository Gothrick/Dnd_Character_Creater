<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Hit points aren't implemented yet: no rule tracks current/max HP
     * (damage, healing, level-up gain), so the columns only held plain
     * user input with no derived value. Dropped rather than left unused
     * until the feature is actually built.
     */
    public function up(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->dropColumn(['current_hp', 'max_hp']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->integer('current_hp')->after('level');
            $table->integer('max_hp')->after('current_hp');
        });
    }
};
