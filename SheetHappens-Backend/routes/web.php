<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('api-explorer/references', 'api-explorer/references')->name('api-explorer.references');
    Route::inertia('api-explorer/characters', 'api-explorer/characters')->name('api-explorer.characters');
    Route::inertia('api-explorer/auth', 'api-explorer/auth')->name('api-explorer.auth');
});

require __DIR__.'/settings.php';
