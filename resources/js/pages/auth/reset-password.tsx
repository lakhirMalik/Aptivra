import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

// Reset Password Page
// Allows the user to set a new password using the token from their reset email.
export default function ResetPassword({ token, email, passwordRules }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });
    const [clientErrors, setClientErrors] = useState<{
        password?: string;
        password_confirmation?: string;
    }>({});

    // Validate new password in TypeScript/JavaScript before sending to Laravel (/reset-password)
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const nextErrors: {
            password?: string;
            password_confirmation?: string;
        } = {};

        if (!data.password) {
            nextErrors.password = 'Please enter a new password.';
        } else if (data.password.length < 8) {
            nextErrors.password = 'Password must be at least 8 characters.';
        }

        if (!data.password_confirmation) {
            nextErrors.password_confirmation =
                'Please confirm your new password.';
        } else if (data.password !== data.password_confirmation) {
            nextErrors.password_confirmation = 'Passwords do not match.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setClientErrors(nextErrors);
            return;
        }

        setClientErrors({});
        post('/reset-password', {
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    }

    const passwordError = clientErrors.password || errors.password;
    const confirmError =
        clientErrors.password_confirmation || errors.password_confirmation;

    return (
        <>
            <Head title="Reset password" />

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
                        readOnly
                        autoComplete="email"
                        className="mt-1 block w-full rounded border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                    />
                    {errors.email && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                    >
                        New Password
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
                        autoFocus
                        autoComplete="new-password"
                        placeholder="Enter new password"
                        title={passwordRules}
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {passwordError && (
                        <p className="mt-1 text-xs text-red-600">
                            {passwordError}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password_confirmation"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Confirm New Password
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
                        placeholder="Re-enter new password"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {confirmError && (
                        <p className="mt-1 text-xs text-red-600">
                            {confirmError}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    data-test="reset-password-button"
                    className="w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                    {processing ? 'Updating...' : 'Reset Password'}
                </button>
            </form>
        </>
    );
}

ResetPassword.layout = {
    title: 'Reset password',
    description: 'Please enter your new password below',
};
