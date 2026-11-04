<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * `score` used to be the final, already-racial-bonused value with no
     * record of the pre-bonus number. It's renamed to `base_score` because
     * the final score is now always computed (base + race/subrace/Half-Elf
     * bonuses) rather than stored.
     */
    public function up(): void
    {
        Schema::table('character_ability', function (Blueprint $table) {
            $table->renameColumn('score', 'base_score');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('character_ability', function (Blueprint $table) {
            $table->renameColumn('base_score', 'score');
        });
    }
};
