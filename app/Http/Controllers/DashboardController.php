<?php

namespace App\Http\Controllers;

use App\Models\CvDocument;
use App\Models\JobFamily;
use App\Models\Organization;
use App\Models\Vacancy;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

// DashboardController manages what data is shown on the dashboard page.
// In viva defense: Explain that it separates Candidate and Employer roles.
// - Employers see their organizations and vacancy counts.
// - Candidates see their uploaded CV status, target roles, and recent open jobs.
class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $isEmployer = $user->isEmployer();

        // 1. If user is an Employer, fetch their company information
        if ($isEmployer) {
            // Load organizations where this user is an owner or member
            $organizations = Organization::query()
                ->whereIn('id', $user->memberships()->pluck('organization_id'))
                ->withCount('vacancies')
                ->get(['id', 'name', 'status']);

            // If user is admin, count pending organizations awaiting approval
            $pendingCount = $user->is_admin
                ? Organization::query()->where('status', 'pending')->count()
                : null;

            return Inertia::render('dashboard', [
                'accountType' => 'employer',
                'isEmployer' => true,
                'organizations' => $organizations,
                'pendingCount' => $pendingCount,
                'cvDocument' => null,
                'recentJobs' => [],
                'jobFamilies' => [],
            ]);
        }

        // 2. If user is a Candidate, fetch their CV status and recent job vacancies
        // Find latest active (unexpired) CV uploaded by this candidate
        $cvDocument = CvDocument::query()
            ->where('user_id', $user->id)
            ->where('expires_at', '>', now())
            ->latest('id')
            ->first();

        // Fetch 3 most recent open vacancies for the candidate to review
        $recentJobs = Vacancy::query()
            ->where('status', 'open')
            ->with(['organization:id,name', 'jobFamily:id,name,slug', 'versions'])
            ->latest('id')
            ->take(3)
            ->get()
            ->map(function (Vacancy $v): array {
                $current = $v->versions->firstWhere('version', $v->current_version);

                return [
                    'id' => $v->id,
                    'organization' => $v->organization?->name,
                    'job_family' => $v->jobFamily?->name,
                    'title' => $current?->title,
                    'criteria_count' => is_array($current?->criteria) ? count($current->criteria) : 0,
                    'published_at' => $current?->published_at,
                ];
            });

        // Load the 3 curated role families (Frontend, Backend, Data Analysis)
        $jobFamilies = JobFamily::query()->get(['id', 'name', 'slug']);

        return Inertia::render('dashboard', [
            'accountType' => 'candidate',
            'isEmployer' => false,
            'organizations' => [],
            'pendingCount' => null,
            'cvDocument' => $cvDocument ? [
                'id' => $cvDocument->id,
                'original_name' => $cvDocument->original_name,
                'status' => $cvDocument->status,
                'failure_reason' => $cvDocument->failure_reason,
                'expires_at' => $cvDocument->expires_at,
            ] : null,
            'recentJobs' => $recentJobs,
            'jobFamilies' => $jobFamilies,
        ]);
    }
}
