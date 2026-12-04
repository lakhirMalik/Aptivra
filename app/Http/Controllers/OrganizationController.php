<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Handles employer company registration and approval.
class OrganizationController extends Controller
{
    // Register a new company organization
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        // Check that only employer accounts can register organizations
        abort_unless(
            $request->user()->isEmployer() || $request->user()->is_admin,
            403,
            'Only employers can create organizations.'
        );

        // Validate company name input
        $validatedData = $request->validate([
            'name' => 'required|string|max:150',
        ]);

        // Wrap organization creation and owner membership assignment in a database transaction
        $organization = DB::transaction(function () use ($request, $validatedData) {
            $org = Organization::create(['name' => $validatedData['name']]);
            $org->memberships()->create([
                'user_id' => $request->user()->id,
                'role' => 'owner',
            ]);

            return $org;
        });

        // Return JSON for API/test requests, or redirect back for Inertia browser forms
        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($organization, 201);
        }

        return back();
    }

    // Approve an organization (admin only)
    public function approve(Request $request, Organization $organization): JsonResponse|RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403, 'Only administrators can approve organizations.');
        $organization->update(['status' => 'approved']);

        // Return JSON for API/test requests, or redirect back for Inertia browser forms
        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($organization);
        }

        return back();
    }
}
