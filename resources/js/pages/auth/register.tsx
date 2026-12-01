import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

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

    // Submit the registration form to Laravel (/register)
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        post('/register', {
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <>
            <Head title="Register" />

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selection: Candidate vs Employer */}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        I want to register as
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label
                            className={`cursor-pointer rounded-md border p-3 ${
                                data.account_type === 'candidate'
                                    ? 'border-blue-600 bg-blue-50 text-blue-900'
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
                            className={`cursor-pointer rounded-md border p-3 ${
                                data.account_type === 'employer'
                                    ? 'border-blue-600 bg-blue-50 text-blue-900'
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
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        autoFocus
                        autoComplete="name"
                        placeholder="Enter your full name"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                    />
                    {errors.name && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.name}
                        </p>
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
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="email"
                        placeholder="yourname@gmail.com"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                    />
                    {errors.email && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.email}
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
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        autoComplete="new-password"
                        placeholder="Enter password"
                        title={passwordRules}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                    />
                    {errors.password && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.password}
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
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        required
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                    />
                    {errors.password_confirmation && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.password_confirmation}
                        </p>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={processing}
                    data-test="register-user-button"
                    className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {processing ? 'Creating account...' : 'Create Account'}
                </button>

                {/* Link to Login page */}
                <p className="text-center text-sm text-gray-600">
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        className="font-medium text-blue-600 hover:underline"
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
