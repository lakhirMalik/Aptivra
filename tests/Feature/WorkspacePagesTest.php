<?php

namespace Tests\Feature;

use App\Models\JobFamily;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WorkspacePagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_pages_render_and_outsiders_are_denied(): void
    {
        $user = User::factory()->create();
        $outsider = User::factory()->create();
        $org = Organization::create(['name' => 'A', 'status' => 'approved']);
        $org->memberships()->create(['user_id' => $user->id, 'role' => 'owner']);

        $family = JobFamily::create(['slug' => 'frontend', 'name' => 'Frontend']);
        $vacancy = $org->vacancies()->create([
            'job_family_id' => $family->id,
            'status' => 'draft',
            'current_version' => 1,
        ]);
        $vacancy->versions()->create([
            'version' => 1,
            'title' => 'Junior React Developer',
            'description' => 'Build UI',
            'criteria' => [['text' => 'React', 'type' => 'required']],
        ]);

        $this->actingAs($user)->get('/workspace')->assertOk();
        $this->actingAs($user)->get("/organizations/{$org->id}/vacancies")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vacancies')
                ->where('vacancies.0.title', 'Junior React Developer')
            );
        $this->actingAs($outsider)->get("/organizations/{$org->id}/vacancies")->assertForbidden();
    }
}
