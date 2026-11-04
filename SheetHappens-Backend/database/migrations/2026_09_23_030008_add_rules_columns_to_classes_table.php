<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * spellcasting_ability_id is null for non-casters (Barbarian, Fighter,
     * Rogue); cantrips/spellbook/slot counts are 0 for them too, so the
     * frontend and CharacterRuleValidator can read "does this class cast
     * spells" from data instead of a class-name check.
     */
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->unsignedTinyInteger('skill_choice_count')->default(2)->after('hit_die');
            $table->foreignId('spellcasting_ability_id')->nullable()->after('skill_choice_count')
                ->constrained('abilities')->nullOnDelete();
            $table->unsignedTinyInteger('cantrips_known_at_creation')->default(0)->after('spellcasting_ability_id');
            $table->unsignedTinyInteger('spellbook_spells_at_creation')->default(0)->after('cantrips_known_at_creation');
            $table->unsignedTinyInteger('spell_slots_level_1')->default(0)->after('spellbook_spells_at_creation');
            $table->boolean('has_fighting_style_choice')->default(false)->after('spell_slots_level_1');
            $table->boolean('has_expertise_choice')->default(false)->after('has_fighting_style_choice');
            $table->unsignedTinyInteger('expertise_choice_count')->default(0)->after('has_expertise_choice');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->dropConstrainedForeignId('spellcasting_ability_id');
            $table->dropColumn([
                'skill_choice_count',
                'cantrips_known_at_creation',
                'spellbook_spells_at_creation',
                'spell_slots_level_1',
                'has_fighting_style_choice',
                'has_expertise_choice',
                'expertise_choice_count',
            ]);
        });
    }
};
