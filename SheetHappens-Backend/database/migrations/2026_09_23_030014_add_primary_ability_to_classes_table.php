<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * The class's key ability, used only for the "this class's key ability
     * is among the character's lowest scores" creation warning. For casters
     * this equals spellcasting_ability_id; kept as its own column so the
     * warning check doesn't special-case non-casters vs casters.
     */
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->foreignId('primary_ability_id')->nullable()->after('hit_die')
                ->constrained('abilities')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->dropConstrainedForeignId('primary_ability_id');
        });
    }
};
