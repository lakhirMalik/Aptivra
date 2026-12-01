import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    passwordRules: string;
    canManageTwoFactor: boolean;
    twoFactorEnabled?: boolean;
};

// Security Settings Page
// Allows the logged-in user to change their password.
export default function Security({
    passwordRules,
    canManageTwoFactor,
    twoFactorEnabled,
}: Props) {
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

    // Send password update request to Laravel (PUT /settings/password)
    function handleUpdatePassword(e: FormEvent) {
        e.preventDefault();

        put('/settings/password', {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <>
            <Head title="Security settings" />

            <div className="space-y-8">
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        Update Password
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Use a strong password with at least 8 characters to keep
                        your account safe.
                    </p>

                    <form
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
                                onChange={(e) =>
                                    setData('current_password', e.target.value)
                                }
                                placeholder="Enter current password"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                            {errors.current_password && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.current_password}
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
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                title={passwordRules}
                                placeholder="Enter new password"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.password}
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
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                placeholder="Re-enter new password"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                            {errors.password_confirmation && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                data-test="update-password-button"
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Password'}
                            </button>

                            {recentlySuccessful && (
                                <span className="text-sm font-medium text-green-700">
                                    Password updated!
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                {/* Simple Security Status Info */}
                <div className="border-t border-gray-200 pt-6">
                    <h2 className="text-base font-bold text-gray-900">
                        Account Security
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Sessions expire automatically after 10 minutes of
                        inactivity.
                    </p>
                    {canManageTwoFactor && (
                        <p className="mt-2 text-sm text-gray-700">
                            Two-Factor Authentication:{' '}
                            <span className="font-semibold">
                                {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </p>
                    )}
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
