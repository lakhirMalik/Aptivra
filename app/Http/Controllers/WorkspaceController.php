<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

// Handles the employer workspace page.
class WorkspaceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Security check: Only employers and system administrators can enter this page
        abort_unless(
            $user->isEmployer() || $user->is_admin,
            403,
            'Employer workspace is reserved for employer accounts.'
        );

        // Fetch organizations owned by or linked to the current employer
        $myOrganizations = Organization::query()
            ->whereIn('id', $user->memberships()->pluck('organization_id'))
            ->withCount('vacancies')
            ->get(['id', 'name', 'status', 'created_at']);

        // If current user is administrator, fetch organizations waiting for approval
        $pendingOrganizations = $user->is_admin
            ? Organization::query()->where('status', 'pending')->get(['id', 'name', 'created_at'])
            : [];

        return Inertia::render('workspace', [
            'organizations' => $myOrganizations,
            'pending' => $pendingOrganizations,
            'isAdmin' => (bool) $user->is_admin,
        ]);
    }
}
