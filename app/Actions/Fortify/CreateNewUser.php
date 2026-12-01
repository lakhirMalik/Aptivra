<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

// CreateNewUser handles new user registration for both Candidates and Employers.
class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        // Simple custom messages shown to users instead of default Laravel messages
        $messages = [
            'name.required' => 'Please enter your full name.',
            'name.max' => 'Your name cannot be longer than 255 characters.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email address.',
            'email.unique' => 'This email is already registered. Try logging in instead.',
            'password.required' => 'Please enter a password.',
            'password.min' => 'Password must be at least 8 characters long.',
            'password.confirmed' => 'Passwords do not match. Please enter the same password twice.',
            'account_type.in' => 'Please choose either Candidate or Employer.',
        ];

        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'account_type' => ['nullable', 'string', 'in:candidate,employer'],
        ], $messages)->validate();

        $accountType = $input['account_type'] ?? 'candidate';

        $user = User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
            'account_type' => $accountType,
        ]);

        // Record registration in the audit log
        Audit::record('account.registered', $user->id, $user, [
            'account_type' => $accountType,
        ]);

        return $user;
    }
}
