<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('subraces', function (Blueprint $table) {
            $table->id();
            $table->foreignId('race_id')->constrained('races')->cascadeOnDelete();
            $table->string('name');
            $table->unsignedTinyInteger('speed_override')->nullable();
            $table->unsignedSmallInteger('darkvision_override')->nullable();
            $table->boolean('grants_wizard_cantrip')->default(false);
            $table->unsignedTinyInteger('extra_language_choice_count')->default(0);
            $table->timestamps();
        });

        Schema::create('subrace_ability_bonus', function (Blueprint $table) {
            $table->foreignId('subrace_id')->constrained('subraces')->cascadeOnDelete();
            $table->foreignId('ability_id')->constrained('abilities')->cascadeOnDelete();
            $table->integer('bonus_value');
            $table->primary(['subrace_id', 'ability_id']);
        });

        Schema::create('subrace_feature', function (Blueprint $table) {
            $table->foreignId('subrace_id')->constrained('subraces')->cascadeOnDelete();
            $table->foreignId('feature_id')->constrained('features')->cascadeOnDelete();
            $table->primary(['subrace_id', 'feature_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subrace_feature');
        Schema::dropIfExists('subrace_ability_bonus');
        Schema::dropIfExists('subraces');
    }
};
