import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

const settingsMenu = [
    { title: 'Profile', href: '/settings/profile' },
    { title: 'Security', href: '/settings/security' },
    { title: 'Appearance', href: '/settings/appearance' },
];

// Settings Layout
// Renders the left menu (Profile, Security, Appearance) beside the active settings form.
export default function SettingsLayout({ children }: PropsWithChildren) {
    const currentUrl = usePage().url;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Manage your profile, password, and theme preferences.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                {/* Left Settings Navigation */}
                <nav className="space-y-1 md:col-span-1" aria-label="Settings">
                    {settingsMenu.map((item) => {
                        const isActive = currentUrl.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`block rounded-md px-3 py-2 text-sm font-medium ${
                                    isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {item.title}
                            </Link>
                        );
                    })}
                </nav>

                {/* Active Settings Section */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs md:col-span-3">
                    {children}
                </div>
            </div>
        </div>
    );
}
