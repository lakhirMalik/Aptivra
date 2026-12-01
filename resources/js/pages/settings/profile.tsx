import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Auth } from '@/types';

// Profile Settings Page
// Allows the user to update their name/email or permanently delete their account.
export default function Profile() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [showDeleteBox, setShowDeleteBox] = useState(false);

    // Form state for updating profile info
    const profileForm = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    // Form state for confirming password before deleting account
    const deleteForm = useForm({
        password: '',
    });

    // Save updated name and email to Laravel (PATCH /settings/profile)
    function handleUpdateProfile(e: FormEvent) {
        e.preventDefault();
        profileForm.patch('/settings/profile', {
            preserveScroll: true,
        });
    }

    // Permanently delete account (DELETE /settings/profile)
    function handleDeleteAccount(e: FormEvent) {
        e.preventDefault();
        deleteForm.delete('/settings/profile', {
            preserveScroll: true,
            onError: () => deleteForm.reset('password'),
        });
    }

    return (
        <>
            <Head title="Profile settings" />

            <div className="space-y-8">
                {/* Update Name & Email Section */}
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        Profile Information
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Update your full name and personal email address.
                    </p>

                    <form
                        onSubmit={handleUpdateProfile}
                        className="mt-4 max-w-md space-y-4"
                    >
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
                                required
                                value={profileForm.data.name}
                                onChange={(e) =>
                                    profileForm.setData('name', e.target.value)
                                }
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                            {profileForm.errors.name && (
                                <p className="mt-1 text-xs text-red-600">
                                    {profileForm.errors.name}
                                </p>
                            )}
                        </div>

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
                                required
                                value={profileForm.data.email}
                                onChange={(e) =>
                                    profileForm.setData('email', e.target.value)
                                }
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                            {profileForm.errors.email && (
                                <p className="mt-1 text-xs text-red-600">
                                    {profileForm.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                data-test="update-profile-button"
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {profileForm.processing ? 'Saving...' : 'Save'}
                            </button>

                            {profileForm.recentlySuccessful && (
                                <span className="text-sm font-medium text-green-700">
                                    Saved!
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                {/* Delete Account Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h2 className="text-lg font-bold text-red-700">
                        Delete Account
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Deleting your account permanently removes your profile
                        and uploaded CV files.
                    </p>

                    {!showDeleteBox ? (
                        <button
                            type="button"
                            onClick={() => setShowDeleteBox(true)}
                            className="mt-4 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        >
                            Delete Account
                        </button>
                    ) : (
                        <form
                            onSubmit={handleDeleteAccount}
                            className="mt-4 max-w-md space-y-3 rounded-md border border-red-200 bg-red-50 p-4"
                        >
                            <p className="text-sm font-medium text-red-800">
                                Enter your password to confirm account deletion:
                            </p>
                            <input
                                type="password"
                                name="password"
                                required
                                value={deleteForm.data.password}
                                onChange={(e) =>
                                    deleteForm.setData(
                                        'password',
                                        e.target.value,
                                    )
                                }
                                placeholder="Current password"
                                className="block w-full rounded-md border border-red-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-red-600 focus:outline-hidden"
                            />
                            {deleteForm.errors.password && (
                                <p className="text-xs text-red-700">
                                    {deleteForm.errors.password}
                                </p>
                            )}
                            <div className="flex items-center gap-2">
                                <button
                                    type="submit"
                                    disabled={deleteForm.processing}
                                    className="rounded-md bg-red-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {deleteForm.processing
                                        ? 'Deleting...'
                                        : 'Confirm Delete'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDeleteBox(false);
                                        deleteForm.reset();
                                        deleteForm.clearErrors();
                                    }}
                                    className="rounded-md border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings/profile' },
        { title: 'Profile', href: '/settings/profile' },
    ],
};
