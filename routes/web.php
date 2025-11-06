<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\DesignationController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\NavigationController;

Route::get('/', function () {
    return redirect()->route('login'); 
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('/user/navigation', [NavigationController::class, 'userNavigation']);
    Route::resource('roles', RoleController::class);
    Route::resource('designations', DesignationController::class);
    Route::resource('departments', DepartmentController::class);
    Route::resource('users', UserController::class);
    Route::post('users/{id}/password', [UserController::class, 'updatePassword'])->name('users.updatePassword');
    Route::get('navigations', [NavigationController::class, 'index']);
    Route::get('navigations/role/{role}', [NavigationController::class, 'forRole']);
    Route::post('navigations/role/save', [NavigationController::class, 'saveRoleAccess']);


});

require __DIR__.'/settings.php';
