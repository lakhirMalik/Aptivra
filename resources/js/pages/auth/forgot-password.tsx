import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Forgot Password Page
// Lets a user enter their email address to receive a password reset link.
export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });
    const [clientEmailError, setClientEmailError] = useState<string>('');

    // Validate email in TypeScript/JavaScript before sending to Laravel (/forgot-password)
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        if (!data.email.trim()) {
            setClientEmailError('Please enter your email address.');
            return;
        }
        if (!EMAIL_REGEX.test(data.email.trim())) {
            setClientEmailError('Please enter a valid email address.');
            return;
        }

        setClientEmailError('');
        post('/forgot-password');
    }

    const emailError = clientEmailError || errors.email;

    return (
        <>
            <Head title="Forgot password" />

            {status && (
                <div className="mb-4 rounded border border-gray-300 bg-gray-100 p-3 text-center text-sm text-gray-900">
                    {status}
                </div>
            )}

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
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
                            setClientEmailError('');
                        }}
                        required
                        autoFocus
                        autoComplete="off"
                        placeholder="yourname@gmail.com"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {emailError && (
                        <p className="mt-1 text-xs text-red-600">
                            {emailError}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    data-test="email-password-reset-link-button"
                    className="w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                    {processing
                        ? 'Sending link...'
                        : 'Email Password Reset Link'}
                </button>

                <p className="text-center text-sm text-gray-600">
                    Remembered your password?{' '}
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

ForgotPassword.layout = {
    title: 'Forgot password',
    description: 'Enter your email to receive a password reset link',
};
