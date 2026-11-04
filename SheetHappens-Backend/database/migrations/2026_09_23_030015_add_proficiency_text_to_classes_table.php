<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Armor/weapon proficiency lists are descriptive PHB text with no
     * further computation (unlike skills/tools/languages, nothing branches
     * on an individual armor or weapon type), so they're plain strings
     * here rather than another set of lookup tables + pivots.
     */
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->string('armor_proficiencies')->nullable()->after('hit_die');
            $table->string('weapon_proficiencies')->nullable()->after('armor_proficiencies');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->dropColumn(['armor_proficiencies', 'weapon_proficiencies']);
        });
    }
};
