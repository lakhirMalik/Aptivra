import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Auth } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Profile Settings Page
// Allows the user to update their name/email or permanently delete their account.
export default function Profile() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [showDeleteBox, setShowDeleteBox] = useState(false);
    const [clientProfileErrors, setClientProfileErrors] = useState<{
        name?: string;
        email?: string;
    }>({});
    const [clientDeleteError, setClientDeleteError] = useState<string>('');

    // Form state for updating profile info
    const profileForm = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    // Form state for confirming password before deleting account
    const deleteForm = useForm({
        password: '',
    });

    // Validate name & email in TypeScript/JavaScript before sending to Laravel (PATCH /settings/profile)
    function handleUpdateProfile(e: FormEvent) {
        e.preventDefault();

        const nextErrors: { name?: string; email?: string } = {};
        if (profileForm.data.name.trim().length < 2) {
            nextErrors.name = 'Full name must be at least 2 characters.';
        }
        if (!profileForm.data.email.trim()) {
            nextErrors.email = 'Please enter your email address.';
        } else if (!EMAIL_REGEX.test(profileForm.data.email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setClientProfileErrors(nextErrors);
            return;
        }

        setClientProfileErrors({});
        profileForm.patch('/settings/profile', {
            preserveScroll: true,
        });
    }

    // Validate password before deleting account (DELETE /settings/profile)
    function handleDeleteAccount(e: FormEvent) {
        e.preventDefault();

        if (!deleteForm.data.password) {
            setClientDeleteError(
                'Please enter your current password to confirm.',
            );
            return;
        }

        setClientDeleteError('');
        deleteForm.delete('/settings/profile', {
            preserveScroll: true,
            onError: () => deleteForm.reset('password'),
        });
    }

    const nameError = clientProfileErrors.name || profileForm.errors.name;
    const emailError = clientProfileErrors.email || profileForm.errors.email;
    const deletePasswordError = clientDeleteError || deleteForm.errors.password;

    return (
        <>
            <Head title="Profile settings" />

            <div className="space-y-6">
                {/* Update Name & Email Section */}
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Profile Information
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Update your full name and personal email address.
                    </p>

                    <form
                        noValidate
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
                                onChange={(e) => {
                                    profileForm.setData('name', e.target.value);
                                    setClientProfileErrors((prev) => ({
                                        ...prev,
                                        name: undefined,
                                    }));
                                }}
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                            {nameError && (
                                <p className="mt-1 text-xs text-red-700">
                                    {nameError}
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
                                onChange={(e) => {
                                    profileForm.setData(
                                        'email',
                                        e.target.value,
                                    );
                                    setClientProfileErrors((prev) => ({
                                        ...prev,
                                        email: undefined,
                                    }));
                                }}
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                            {emailError && (
                                <p className="mt-1 text-xs text-red-700">
                                    {emailError}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                data-test="update-profile-button"
                                className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                            >
                                {profileForm.processing ? 'Saving...' : 'Save'}
                            </button>

                            {profileForm.recentlySuccessful && (
                                <span className="text-sm font-medium text-gray-800">
                                    Saved!
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                <hr className="border-gray-300" />

                {/* Delete Account Section */}
                <div>
                    <h2 className="text-base font-bold text-red-700">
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
                            className="mt-4 border border-red-400 bg-white px-3.5 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                            Delete Account
                        </button>
                    ) : (
                        <form
                            noValidate
                            onSubmit={handleDeleteAccount}
                            className="mt-4 max-w-md space-y-3 border border-red-300 bg-red-50 p-4"
                        >
                            <p className="text-sm font-medium text-red-800">
                                Enter your password to confirm account deletion:
                            </p>
                            <input
                                type="password"
                                name="password"
                                required
                                value={deleteForm.data.password}
                                onChange={(e) => {
                                    deleteForm.setData(
                                        'password',
                                        e.target.value,
                                    );
                                    setClientDeleteError('');
                                }}
                                placeholder="Current password"
                                className="block w-full border border-red-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:border-red-600 focus:outline-hidden"
                            />
                            {deletePasswordError && (
                                <p className="text-xs text-red-700">
                                    {deletePasswordError}
                                </p>
                            )}
                            <div className="flex items-center gap-2">
                                <button
                                    type="submit"
                                    disabled={deleteForm.processing}
                                    className="bg-red-700 px-3.5 py-1.5 text-sm text-white hover:bg-red-800 disabled:opacity-50"
                                >
                                    {deleteForm.processing
                                        ? 'Deleting...'
                                        : 'Confirm Delete'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDeleteBox(false);
                                        setClientDeleteError('');
                                        deleteForm.reset();
                                        deleteForm.clearErrors();
                                    }}
                                    className="border border-gray-400 bg-white px-3.5 py-1.5 text-sm text-gray-800 hover:bg-gray-100"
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
