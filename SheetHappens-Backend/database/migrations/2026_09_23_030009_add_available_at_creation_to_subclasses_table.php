<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Only Life Domain is offered to Clerics at creation; other Cleric
     * domains (and other classes' level 2/3 subclasses) exist in reference
     * data for the future but are filtered out of creation via this flag
     * instead of a hardcoded "Life Domain" name check.
     */
    public function up(): void
    {
        Schema::table('subclasses', function (Blueprint $table) {
            $table->boolean('available_at_creation')->default(true)->after('name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subclasses', function (Blueprint $table) {
            $table->dropColumn('available_at_creation');
        });
    }
};
