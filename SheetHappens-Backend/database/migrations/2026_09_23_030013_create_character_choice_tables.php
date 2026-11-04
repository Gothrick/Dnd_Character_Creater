<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * These pivots store only player choices. Fixed grants (a race's
     * default languages, a background's fixed tools, a Life Domain
     * cleric's always-prepared spells) are derived from the reference
     * data at read time and never duplicated here.
     */
    public function up(): void
    {
        // Extra languages picked via Human/Half-Elf/High Elf or a
        // background's language-choice count.
        Schema::create('character_language', function (Blueprint $table) {
            $table->foreignId('character_id')->constrained('characters')->cascadeOnDelete();
            $table->foreignId('language_id')->constrained('languages')->cascadeOnDelete();
            $table->primary(['character_id', 'language_id']);
        });

        // Tools chosen for a background's "one of category" slot.
        Schema::create('character_tool', function (Blueprint $table) {
            $table->foreignId('character_id')->constrained('characters')->cascadeOnDelete();
            $table->foreignId('tool_id')->constrained('tools')->cascadeOnDelete();
            $table->primary(['character_id', 'tool_id']);
        });

        // Cleric/Wizard chosen cantrips and the Wizard's spellbook spells.
        Schema::create('character_spell', function (Blueprint $table) {
            $table->foreignId('character_id')->constrained('characters')->cascadeOnDelete();
            $table->foreignId('spell_id')->constrained('spells')->cascadeOnDelete();
            $table->primary(['character_id', 'spell_id']);
        });

        // The two abilities a Half-Elf's flexible +1/+1 was applied to.
        Schema::create('character_ability_bonus_choice', function (Blueprint $table) {
            $table->foreignId('character_id')->constrained('characters')->cascadeOnDelete();
            $table->foreignId('ability_id')->constrained('abilities')->cascadeOnDelete();
            $table->primary(['character_id', 'ability_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('character_ability_bonus_choice');
        Schema::dropIfExists('character_spell');
        Schema::dropIfExists('character_tool');
        Schema::dropIfExists('character_language');
    }
};
