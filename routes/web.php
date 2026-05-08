<?php

use App\Http\Controllers\KebunController;
use App\Http\Controllers\KomoditasController;
use App\Http\Controllers\ProvinsiController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Api\KebunController as ApiKebunController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/peta-interaktif', function () {
    return Inertia::render('PetaInteraktif');
})->middleware(['auth', 'verified'])->name('peta.interaktif');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    // CRUD
    Route::resource('kebun', KebunController::class);
    Route::resource('komoditas', KomoditasController::class);
    Route::resource('provinsi', ProvinsiController::class);
    
    Route::get('/api/kebun/geojson', [ApiKebunController::class, 'getGeoJson'])->name('api.kebun.geojson');
});

require __DIR__.'/auth.php';
