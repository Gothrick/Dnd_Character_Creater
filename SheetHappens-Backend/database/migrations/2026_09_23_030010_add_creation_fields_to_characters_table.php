<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * armor_class is dropped: it's now computed from ability scores and
     * class rules (CharacterCalculator), never stored. background_id is
     * required going forward; existing dev/test data is reseeded rather
     * than backfilled.
     */
    public function up(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->dropColumn('armor_class');

            $table->foreignId('subrace_id')->nullable()->after('race_id')
                ->constrained('subraces')->nullOnDelete();
            $table->foreignId('background_id')->after('subclass_id')
                ->constrained('backgrounds');
            $table->foreignId('draconic_ancestry_id')->nullable()->after('background_id')
                ->constrained('draconic_ancestries')->nullOnDelete();
            $table->foreignId('high_elf_cantrip_id')->nullable()->after('draconic_ancestry_id')
                ->constrained('spells')->nullOnDelete();
            $table->foreignId('fighting_style_id')->nullable()->after('high_elf_cantrip_id')
                ->constrained('fighting_styles')->nullOnDelete();
            $table->foreignId('expertise_tool_id')->nullable()->after('fighting_style_id')
                ->constrained('tools')->nullOnDelete();
            $table->string('ability_score_method')->nullable()->after('expertise_tool_id');
            $table->string('alignment')->nullable()->after('ability_score_method');
            $table->text('appearance')->nullable()->after('alignment');
            $table->text('personality_traits')->nullable()->after('appearance');
            $table->text('ideals')->nullable()->after('personality_traits');
            $table->text('bonds')->nullable()->after('ideals');
            $table->text('flaws')->nullable()->after('bonds');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('characters', function (Blueprint $table) {
            $table->dropConstrainedForeignId('subrace_id');
            $table->dropConstrainedForeignId('background_id');
            $table->dropConstrainedForeignId('draconic_ancestry_id');
            $table->dropConstrainedForeignId('high_elf_cantrip_id');
            $table->dropConstrainedForeignId('fighting_style_id');
            $table->dropConstrainedForeignId('expertise_tool_id');
            $table->dropColumn([
                'ability_score_method',
                'alignment',
                'appearance',
                'personality_traits',
                'ideals',
                'bonds',
                'flaws',
            ]);
            $table->integer('armor_class')->default(10);
        });
    }
};
