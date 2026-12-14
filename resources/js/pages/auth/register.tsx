import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
    passwordRules: string;
};

// Registration Page
// Allows a new user to register as either a Candidate or an Employer.
export default function Register({ passwordRules }: Props) {
    // Check the URL query string (?type=employer) to pre-select the role
    const initialRole =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('type') === 'employer'
            ? 'employer'
            : 'candidate';

    // Store form inputs and validation errors using Inertia's useForm hook
    const { data, setData, post, processing, errors, reset } = useForm({
        account_type: initialRole as 'candidate' | 'employer',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [clientErrors, setClientErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
        password_confirmation?: string;
    }>({});

    // Validate inputs in TypeScript/JavaScript before sending to Laravel (/register)
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const nextErrors: {
            name?: string;
            email?: string;
            password?: string;
            password_confirmation?: string;
        } = {};

        if (data.name.trim().length < 2) {
            nextErrors.name = 'Full name must be at least 2 characters.';
        }

        if (!data.email.trim()) {
            nextErrors.email = 'Please enter your email address.';
        } else if (!EMAIL_REGEX.test(data.email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }

        if (!data.password) {
            nextErrors.password = 'Please enter a password.';
        } else if (data.password.length < 8) {
            nextErrors.password = 'Password must be at least 8 characters.';
        }

        if (!data.password_confirmation) {
            nextErrors.password_confirmation = 'Please confirm your password.';
        } else if (data.password !== data.password_confirmation) {
            nextErrors.password_confirmation = 'Passwords do not match.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setClientErrors(nextErrors);
            return;
        }

        setClientErrors({});
        post('/register', {
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    }

    const nameError = clientErrors.name || errors.name;
    const emailError = clientErrors.email || errors.email;
    const passwordError = clientErrors.password || errors.password;
    const confirmError =
        clientErrors.password_confirmation || errors.password_confirmation;

    return (
        <>
            <Head title="Register" />

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selection: Candidate vs Employer */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        I want to register as
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label
                            className={`cursor-pointer rounded border p-3 ${
                                data.account_type === 'candidate'
                                    ? 'border-gray-900 bg-gray-100 text-gray-900'
                                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <input
                                type="radio"
                                name="account_type"
                                value="candidate"
                                checked={data.account_type === 'candidate'}
                                onChange={() =>
                                    setData('account_type', 'candidate')
                                }
                                className="mr-2"
                            />
                            <span className="text-sm font-semibold">
                                Candidate
                            </span>
                            <p className="mt-1 text-xs text-gray-500">
                                Upload CV &amp; apply
                            </p>
                        </label>

                        <label
                            className={`cursor-pointer rounded border p-3 ${
                                data.account_type === 'employer'
                                    ? 'border-gray-900 bg-gray-100 text-gray-900'
                                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <input
                                type="radio"
                                name="account_type"
                                value="employer"
                                checked={data.account_type === 'employer'}
                                onChange={() =>
                                    setData('account_type', 'employer')
                                }
                                className="mr-2"
                            />
                            <span className="text-sm font-semibold">
                                Employer
                            </span>
                            <p className="mt-1 text-xs text-gray-500">
                                Post jobs &amp; review
                            </p>
                        </label>
                    </div>
                    {errors.account_type && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.account_type}
                        </p>
                    )}
                </div>

                {/* Full Name Field */}
                <div>
                    <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Full Name
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => {
                            setData('name', e.target.value);
                            setClientErrors((prev) => ({
                                ...prev,
                                name: undefined,
                            }));
                        }}
                        required
                        autoFocus
                        autoComplete="name"
                        placeholder="Enter your full name"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {nameError && (
                        <p className="mt-1 text-xs text-red-600">{nameError}</p>
                    )}
                </div>

                {/* Personal Email Field (checked by ValidPersonalEmail rule on backend) */}
                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Personal Email Address
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => {
                            setData('email', e.target.value);
                            setClientErrors((prev) => ({
                                ...prev,
                                email: undefined,
                            }));
                        }}
                        required
                        autoComplete="email"
                        placeholder="yourname@gmail.com"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {emailError && (
                        <p className="mt-1 text-xs text-red-600">
                            {emailError}
                        </p>
                    )}
                </div>

                {/* Password Field */}
                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => {
                            setData('password', e.target.value);
                            setClientErrors((prev) => ({
                                ...prev,
                                password: undefined,
                            }));
                        }}
                        required
                        autoComplete="new-password"
                        placeholder="Enter password"
                        title={passwordRules}
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {passwordError && (
                        <p className="mt-1 text-xs text-red-600">
                            {passwordError}
                        </p>
                    )}
                </div>

                {/* Confirm Password Field */}
                <div>
                    <label
                        htmlFor="password_confirmation"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Confirm Password
                    </label>
                    <input
                        id="password_confirmation"
                        name="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) => {
                            setData('password_confirmation', e.target.value);
                            setClientErrors((prev) => ({
                                ...prev,
                                password_confirmation: undefined,
                            }));
                        }}
                        required
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {confirmError && (
                        <p className="mt-1 text-xs text-red-600">
                            {confirmError}
                        </p>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={processing}
                    data-test="register-user-button"
                    className="w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                    {processing ? 'Creating account...' : 'Create Account'}
                </button>

                {/* Link to Login page */}
                <p className="text-center text-sm text-gray-600">
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        className="font-medium text-gray-900 underline"
                    >
                        Log in
                    </Link>
                </p>
            </form>
        </>
    );
}

Register.layout = {
    title: 'Create an account',
    description:
        'Choose your role and enter your details to create your account',
};
