import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Props = {
    passwordRules: string;
    canManageTwoFactor: boolean;
    twoFactorEnabled?: boolean;
};

// Security Settings Page
// Allows the logged-in user to change their password.
export default function Security({ passwordRules }: Props) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
        reset,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [clientErrors, setClientErrors] = useState<{
        current_password?: string;
        password?: string;
        password_confirmation?: string;
    }>({});

    // Validate passwords in TypeScript/JavaScript before sending to Laravel (PUT /settings/password)
    function handleUpdatePassword(e: FormEvent) {
        e.preventDefault();

        const nextErrors: {
            current_password?: string;
            password?: string;
            password_confirmation?: string;
        } = {};

        if (!data.current_password) {
            nextErrors.current_password = 'Please enter your current password.';
        }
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
        put('/settings/password', {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: () => reset('password', 'password_confirmation'),
        });
    }

    const currentPasswordError =
        clientErrors.current_password || errors.current_password;
    const passwordError = clientErrors.password || errors.password;
    const confirmError =
        clientErrors.password_confirmation || errors.password_confirmation;

    return (
        <>
            <Head title="Security settings" />

            <div className="space-y-6">
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Update Password
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Use a strong password with at least 8 characters to keep
                        your account safe.
                    </p>

                    <form
                        noValidate
                        onSubmit={handleUpdatePassword}
                        className="mt-4 max-w-md space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="current_password"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Current Password
                            </label>
                            <input
                                id="current_password"
                                name="current_password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={data.current_password}
                                onChange={(e) => {
                                    setData('current_password', e.target.value);
                                    setClientErrors((prev) => ({
                                        ...prev,
                                        current_password: undefined,
                                    }));
                                }}
                                placeholder="Enter current password"
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                            {currentPasswordError && (
                                <p className="mt-1 text-xs text-red-700">
                                    {currentPasswordError}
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
                                required
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(e) => {
                                    setData('password', e.target.value);
                                    setClientErrors((prev) => ({
                                        ...prev,
                                        password: undefined,
                                    }));
                                }}
                                title={passwordRules}
                                placeholder="Enter new password"
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                            {passwordError && (
                                <p className="mt-1 text-xs text-red-700">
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
                                required
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(e) => {
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    );
                                    setClientErrors((prev) => ({
                                        ...prev,
                                        password_confirmation: undefined,
                                    }));
                                }}
                                placeholder="Re-enter new password"
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                            {confirmError && (
                                <p className="mt-1 text-xs text-red-700">
                                    {confirmError}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                data-test="update-password-button"
                                className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Password'}
                            </button>

                            {recentlySuccessful && (
                                <span className="text-sm font-medium text-gray-800">
                                    Password updated!
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                <hr className="border-gray-300" />

                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Session Timeout
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Sessions expire automatically after 10 minutes of
                        inactivity.
                    </p>
                </div>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings/profile' },
        { title: 'Security', href: '/settings/security' },
    ],
};
