<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Vacancy;

// VacancyPolicy checks if a user is allowed to manage an organization's vacancy.
class VacancyPolicy
{
    // Only owners or recruiters of the vacancy's organization can edit, publish, or close it
    public function manage(User $user, Vacancy $vacancy): bool
    {
        return $user->memberships()
            ->where('organization_id', $vacancy->organization_id)
            ->whereIn('role', ['owner', 'recruiter'])
            ->exists();
    }
}
