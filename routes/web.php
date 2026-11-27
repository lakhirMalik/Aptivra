<?php

use App\Http\Controllers\CvDocumentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\PreparationController;
use App\Http\Controllers\VacancyController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Support\Facades\Route;

// Public routes for visitors
Route::inertia('/', 'welcome')->name('home');
Route::get('jobs', [VacancyController::class, 'publicIndex'])->name('jobs.index');
Route::get('jobs/{vacancy}', [VacancyController::class, 'publicShow'])->name('jobs.show');

// Prototypes for reference
Route::inertia('/prototype/candidate', 'prototype/candidate');
Route::inertia('/prototype/employer', 'prototype/employer');

// Protected routes (user must be logged in and email verified)
Route::middleware(['auth', 'verified'])->group(function () {
    // User dashboard
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Employer organization & workspace management
    Route::post('organizations', [OrganizationController::class, 'store']);
    Route::post('organizations/{organization}/approve', [OrganizationController::class, 'approve']);
    Route::get('workspace', [WorkspaceController::class, 'index']);

    // Vacancy posting and controls
    Route::post('organizations/{organization}/vacancies', [VacancyController::class, 'store']);
    Route::put('vacancies/{vacancy}', [VacancyController::class, 'update']);
    Route::post('vacancies/{vacancy}/publish', [VacancyController::class, 'publish']);
    Route::post('vacancies/{vacancy}/close', [VacancyController::class, 'close']);
    Route::get('organizations/{organization}/vacancies', [VacancyController::class, 'index']);

    // Candidate CV upload and management
    Route::post('cv-documents', [CvDocumentController::class, 'store'])->middleware('throttle:10,60');
    Route::get('cv-documents/{cvDocument}', [CvDocumentController::class, 'show']);
    Route::delete('cv-documents/{cvDocument}', [CvDocumentController::class, 'destroy']);
    Route::get('cv-upload', [CvDocumentController::class, 'page'])->name('cv-upload');

    // Candidate career preparation & MCQ practice (Week 7-8 deliverable)
    Route::get('preparation', [PreparationController::class, 'index'])->name('preparation');
});

require __DIR__.'/settings.php';
