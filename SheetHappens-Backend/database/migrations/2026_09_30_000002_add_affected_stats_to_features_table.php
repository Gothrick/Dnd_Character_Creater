<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Which character-sheet statistics a feature changes (e.g. Unarmored
     * Defense → armor_class), so the sheet can highlight them while the
     * feature is hovered. A JSON list of stat keys — see
     * FeatureAffectedStatsSeeder for the vocabulary. Null means none.
     */
    public function up(): void
    {
        Schema::table('features', function (Blueprint $table) {
            $table->json('affected_stats')->nullable()->after('description');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('features', function (Blueprint $table) {
            $table->dropColumn('affected_stats');
        });
    }
};
