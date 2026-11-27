<?php

namespace Tests\Feature;

use App\Models\JobFamily;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PreparationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $response = $this->get('/preparation');
        $response->assertRedirect('/login');
    }

    public function test_candidate_can_access_preparation_page(): void
    {
        JobFamily::create(['slug' => 'frontend', 'name' => 'Frontend Development']);
        JobFamily::create(['slug' => 'backend', 'name' => 'Backend Development']);
        JobFamily::create(['slug' => 'data-analysis', 'name' => 'Data Analysis']);

        $candidate = User::factory()->candidate()->create();

        $response = $this->actingAs($candidate)->get('/preparation');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('preparation')
            ->has('roles', 3)
            ->has('practiceTracks.frontend')
            ->has('practiceTracks.backend')
            ->has('practiceTracks.data-analysis')
        );
    }

    public function test_employer_cannot_access_preparation_page(): void
    {
        $employer = User::factory()->employer()->create();

        $response = $this->actingAs($employer)->get('/preparation');

        $response->assertForbidden();
    }
}
