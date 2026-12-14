import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

const settingsMenu = [
    { title: 'Profile', href: '/settings/profile' },
    { title: 'Security', href: '/settings/security' },
];

// Settings Layout
// Renders simple horizontal tabs (Profile | Security) above the settings form.
export default function SettingsLayout({ children }: PropsWithChildren) {
    const currentUrl = usePage().url;

    return (
        <div className="space-y-5">
            <div className="border-b border-gray-300 pb-3">
                <h1 className="text-xl font-bold text-gray-900">Settings</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Manage your profile and password.
                </p>
            </div>

            {/* Simple Horizontal Tabs */}
            <nav
                className="flex gap-4 border-b border-gray-300 text-sm"
                aria-label="Settings"
            >
                {settingsMenu.map((item) => {
                    const isActive = currentUrl.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`pb-2 ${
                                isActive
                                    ? 'border-b-2 border-gray-900 font-semibold text-gray-900'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            {/* Active Settings Section */}
            <div className="pt-1">{children}</div>
        </div>
    );
}
