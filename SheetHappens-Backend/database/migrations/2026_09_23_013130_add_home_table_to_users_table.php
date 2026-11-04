<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * « home_table » : description libre de la table de jeu habituelle du
     * joueur (lieu, jour, heure), modifiable depuis la page des paramètres.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('home_table')->nullable()->after('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('home_table');
        });
    }
};
