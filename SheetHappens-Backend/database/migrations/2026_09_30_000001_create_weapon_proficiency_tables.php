<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Weapon proficiencies granted by a class, a race (Dwarven Combat
     * Training) or a subrace (Elf/Drow Weapon Training), one row per weapon
     * — "simple weapons" is expanded to every simple weapon at seed time —
     * so a character's proficiency with a given weapon is a plain lookup.
     * The classes' `weapon_proficiencies` text column stays as the
     * human-readable summary shown on the sheet.
     */
    public function up(): void
    {
        Schema::create('class_weapon', function (Blueprint $table) {
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->foreignId('weapon_id')->constrained('weapons')->cascadeOnDelete();
            $table->primary(['class_id', 'weapon_id']);
        });

        Schema::create('race_weapon', function (Blueprint $table) {
            $table->foreignId('race_id')->constrained('races')->cascadeOnDelete();
            $table->foreignId('weapon_id')->constrained('weapons')->cascadeOnDelete();
            $table->primary(['race_id', 'weapon_id']);
        });

        Schema::create('subrace_weapon', function (Blueprint $table) {
            $table->foreignId('subrace_id')->constrained('subraces')->cascadeOnDelete();
            $table->foreignId('weapon_id')->constrained('weapons')->cascadeOnDelete();
            $table->primary(['subrace_id', 'weapon_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subrace_weapon');
        Schema::dropIfExists('race_weapon');
        Schema::dropIfExists('class_weapon');
    }
};
