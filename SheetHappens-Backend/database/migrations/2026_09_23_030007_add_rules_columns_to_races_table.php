<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * These columns generalize racial sub-choices as data instead of
     * `if ($race->name === 'Half-Elf')` checks: extra_skill_choice_count
     * and extra_ability_choice_count/_amount only apply to Half-Elf today,
     * extra_language_choice_count applies to Human and Half-Elf, and
     * has_draconic_ancestry_choice only to Dragonborn.
     */
    public function up(): void
    {
        Schema::table('races', function (Blueprint $table) {
            $table->unsignedTinyInteger('speed')->default(30)->after('name');
            $table->string('size')->default('Medium')->after('speed');
            $table->unsignedSmallInteger('darkvision_range')->nullable()->after('size');
            $table->unsignedTinyInteger('extra_skill_choice_count')->default(0)->after('darkvision_range');
            $table->unsignedTinyInteger('extra_language_choice_count')->default(0)->after('extra_skill_choice_count');
            $table->unsignedTinyInteger('extra_ability_choice_count')->default(0)->after('extra_language_choice_count');
            $table->unsignedTinyInteger('extra_ability_choice_amount')->default(0)->after('extra_ability_choice_count');
            $table->boolean('has_draconic_ancestry_choice')->default(false)->after('extra_ability_choice_amount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('races', function (Blueprint $table) {
            $table->dropColumn([
                'speed',
                'size',
                'darkvision_range',
                'extra_skill_choice_count',
                'extra_language_choice_count',
                'extra_ability_choice_count',
                'extra_ability_choice_amount',
                'has_draconic_ancestry_choice',
            ]);
        });
    }
};
