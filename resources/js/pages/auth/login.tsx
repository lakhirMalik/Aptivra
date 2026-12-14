import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
    status?: string;
    canResetPassword: boolean;
};

// Login Page
// Allows registered users (Candidates and Employers) to sign in.
export default function Login({ status, canResetPassword }: Props) {
    // Store email, password, remember checkbox, loading state, and server errors
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const [clientErrors, setClientErrors] = useState<{
        email?: string;
        password?: string;
    }>({});

    // Validate inputs in TypeScript/JavaScript before sending to Laravel (/login)
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const nextErrors: { email?: string; password?: string } = {};
        if (!data.email.trim()) {
            nextErrors.email = 'Please enter your email address.';
        } else if (!EMAIL_REGEX.test(data.email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }

        if (!data.password) {
            nextErrors.password = 'Please enter your password.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setClientErrors(nextErrors);
            return;
        }

        setClientErrors({});
        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    const emailError = clientErrors.email || errors.email;
    const passwordError = clientErrors.password || errors.password;

    return (
        <>
            <Head title="Log in" />

            {/* Status banner (for example after resetting password) */}
            {status && (
                <div className="mb-4 rounded border border-gray-300 bg-gray-100 p-3 text-center text-sm text-gray-900">
                    {status}
                </div>
            )}

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Email Address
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
                        autoFocus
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
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Password
                        </label>
                        {canResetPassword && (
                            <Link
                                href="/forgot-password"
                                className="text-xs font-medium text-gray-900 underline"
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>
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
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {passwordError && (
                        <p className="mt-1 text-xs text-red-600">
                            {passwordError}
                        </p>
                    )}
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center gap-2">
                    <input
                        id="remember"
                        name="remember"
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                    />
                    <label htmlFor="remember" className="text-sm text-gray-700">
                        Remember me
                    </label>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={processing}
                    data-test="login-button"
                    className="w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                    {processing ? 'Logging in...' : 'Log in'}
                </button>

                {/* Link to Registration Page */}
                <p className="text-center text-sm text-gray-600">
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/register"
                        className="font-medium text-gray-900 underline"
                    >
                        Create an account
                    </Link>
                </p>
            </form>
        </>
    );
}

Login.layout = {
    title: 'Log in to your account',
    description: 'Enter your email and password to sign in',
};
