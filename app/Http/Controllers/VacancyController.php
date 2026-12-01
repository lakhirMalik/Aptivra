<?php

namespace App\Http\Controllers;

use App\Models\JobFamily;
use App\Models\Organization;
use App\Models\Vacancy;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

// VacancyController handles creating, updating, publishing, and browsing job vacancies.
// Viva explanation:
// - Only approved organization owners/recruiters can post vacancies.
// - Vacancies use immutable versioning (current_version). Updates create a new version row.
// - Employers cannot browse public jobs (/jobs); they are redirected to their dashboard/workspace.
// - Candidates and guests can browse open vacancies and see explicit criteria.
class VacancyController extends Controller
{
    /** @return array<string, mixed> */
    private function rules(): array
    {
        return [
            'title' => 'required|string|max:150',
            'description' => 'required|string|max:10000',
            'criteria' => 'required|array|min:1|max:30',
            'criteria.*.text' => 'required|string|max:300',
            'criteria.*.type' => 'required|in:required,preferred',
        ];
    }

    /** @param array<string, mixed> $data */
    private function addVersion(Vacancy $vacancy, array $data): void
    {
        $n = $vacancy->current_version + 1;
        $vacancy->versions()->create([
            'version' => $n,
            'title' => $data['title'],
            'description' => $data['description'],
            'criteria' => $data['criteria'],
        ]);
        $vacancy->update(['current_version' => $n]);
    }

    // Create a new vacancy for an approved organization
    public function store(Request $request, Organization $organization): JsonResponse
    {
        $isStaff = $request->user()->memberships()
            ->where('organization_id', $organization->id)
            ->whereIn('role', ['owner', 'recruiter'])->exists();
        abort_unless($isStaff && $organization->status === 'approved', 403, 'Only staff of approved organizations can create vacancies.');

        $data = $request->validate($this->rules() + ['job_family_id' => 'required|exists:job_families,id']);

        $vacancy = DB::transaction(function () use ($organization, $data) {
            $v = $organization->vacancies()->create(['job_family_id' => $data['job_family_id']]);
            $this->addVersion($v, $data);

            return $v;
        });

        return response()->json($vacancy->load('versions'), 201);
    }

    // Update an existing vacancy (creates a new version)
    public function update(Request $request, Vacancy $vacancy): JsonResponse
    {
        Gate::authorize('manage', $vacancy);
        $this->addVersion($vacancy, $request->validate($this->rules()));

        return response()->json($vacancy->load('versions'));
    }

    // Publish a draft vacancy to make it public
    public function publish(Request $request, Vacancy $vacancy): JsonResponse
    {
        Gate::authorize('manage', $vacancy);
        $vacancy->versions()->where('version', $vacancy->current_version)
            ->update(['published_at' => now()]);
        $vacancy->update(['status' => 'open']);
        Audit::record('vacancy.published', $request->user()->id, $vacancy);

        return response()->json($vacancy->fresh());
    }

    // Close an open vacancy
    public function close(Request $request, Vacancy $vacancy): JsonResponse
    {
        Gate::authorize('manage', $vacancy);
        $vacancy->update(['status' => 'closed']);
        Audit::record('vacancy.closed', $request->user()->id, $vacancy);

        return response()->json($vacancy->fresh());
    }

    // Public job browse list (for guests and candidates)
    public function publicIndex(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        // Viva note: Employers are redirected away from candidate job browse to their dashboard
        if ($user !== null && $user->isEmployer() && ! $user->is_admin) {
            return redirect()->route('dashboard');
        }

        $query = Vacancy::query()
            ->where('status', 'open')
            ->with(['organization:id,name', 'jobFamily:id,name,slug', 'versions']);

        if ($request->filled('family')) {
            $query->whereHas('jobFamily', fn ($q) => $q->where('slug', $request->query('family')));
        }

        $vacancies = $query->latest('id')->get()->map(function (Vacancy $v): array {
            $current = $v->versions->firstWhere('version', $v->current_version);

            return [
                'id' => $v->id,
                'organization' => $v->organization?->name,
                'job_family' => $v->jobFamily?->name,
                'job_family_slug' => $v->jobFamily?->slug,
                'title' => $current?->title,
                'description' => $current?->description,
                'criteria_count' => is_array($current?->criteria) ? count($current->criteria) : 0,
                'published_at' => $current?->published_at,
            ];
        });

        $jobFamilies = JobFamily::query()->get(['id', 'name', 'slug']);

        return Inertia::render('jobs/index', [
            'vacancies' => $vacancies,
            'jobFamilies' => $jobFamilies,
            'selectedFamily' => $request->query('family'),
        ]);
    }

    // Single public vacancy details
    public function publicShow(Vacancy $vacancy): Response
    {
        abort_unless($vacancy->status === 'open', 404, 'Vacancy not found or not currently open.');

        $current = $vacancy->versions()->where('version', $vacancy->current_version)->firstOrFail();

        return Inertia::render('jobs/show', [
            'vacancy' => [
                'id' => $vacancy->id,
                'organization' => $vacancy->organization?->name,
                'job_family' => $vacancy->jobFamily?->name,
                'version' => $current->version,
                'title' => $current->title,
                'description' => $current->description,
                'criteria' => $current->criteria ?? [],
                'published_at' => $current->published_at,
            ],
        ]);
    }

    // Organization staff vacancies list
    public function index(Request $request, Organization $organization): Response
    {
        $user = $request->user();
        $isStaff = $user->memberships()->where('organization_id', $organization->id)->exists();
        abort_unless($isStaff || $user->is_admin, 403);

        // Include the title from the current version so the vacancies page can display it
        $vacancies = $organization->vacancies()
            ->with(['jobFamily', 'versions'])
            ->latest('id')
            ->get()
            ->map(function (Vacancy $vacancy): array {
                $current = $vacancy->versions->firstWhere('version', $vacancy->current_version);

                return [
                    'id' => $vacancy->id,
                    'status' => $vacancy->status,
                    'title' => $current?->title,
                ];
            });

        $jobFamilies = JobFamily::query()->get(['id', 'name', 'slug']);

        return Inertia::render('vacancies', [
            'organization' => $organization->only(['id', 'name', 'status']),
            'vacancies' => $vacancies,
            'jobFamilies' => $jobFamilies,
        ]);
    }
}
