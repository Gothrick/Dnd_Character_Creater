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
        Schema::create('backgrounds', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('feature_name');
            $table->text('feature_description');
            $table->unsignedTinyInteger('extra_language_choice_count')->default(0);
            // Null when the background grants no tool choice. No PHB 2014
            // background offers more than one "pick one of category X" tool
            // slot, so a single nullable column covers every case without a
            // choice-row table (which can't express "no tool yet" through a
            // belongsToMany join anyway).
            $table->string('tool_choice_category')->nullable();
            $table->timestamps();
        });

        // The background's two fixed skill proficiencies.
        Schema::create('background_skill', function (Blueprint $table) {
            $table->foreignId('background_id')->constrained('backgrounds')->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained('skills')->cascadeOnDelete();
            $table->primary(['background_id', 'skill_id']);
        });

        // Fixed tool grants only, derived at read time, never stored
        // per-character. The "choose one of category X" slot lives on
        // backgrounds.tool_choice_category instead; the player's actual
        // pick is stored in character_tool.
        Schema::create('background_tool', function (Blueprint $table) {
            $table->foreignId('background_id')->constrained('backgrounds')->cascadeOnDelete();
            $table->foreignId('tool_id')->constrained('tools')->cascadeOnDelete();
            $table->primary(['background_id', 'tool_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('background_tool');
        Schema::dropIfExists('background_skill');
        Schema::dropIfExists('backgrounds');
    }
};
