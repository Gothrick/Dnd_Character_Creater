<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Only the player-set current hit points are stored: the maximum is
     * derived from class, Constitution, level and race (see
     * Character::maxHitPoints()). Null means "at full health", so a new or
     * never-edited character always follows its maximum as it levels up.
     */
    public function up(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->unsignedSmallInteger('current_hp')->nullable()->after('level');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->dropColumn('current_hp');
        });
    }
};
