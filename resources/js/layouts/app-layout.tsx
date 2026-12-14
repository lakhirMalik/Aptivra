import { Link, router, usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import AppLogo from '@/components/app-logo';
import type { BreadcrumbItem } from '@/types';

type SharedUser = {
    id: number;
    name: string;
    email: string;
    account_type?: string;
    is_employer?: boolean;
};

// Main Application Layout
// Used automatically for logged-in pages (Dashboard, Workspace, CV Upload, Preparation, Settings)
// and public browsing pages (/jobs) when a guest visits.
export default function AppLayout({
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const page = usePage<{ auth: { user?: SharedUser | null } }>();
    const user = page.props.auth.user ?? null;
    const currentUrl = page.url;

    // Controls mobile navigation menu open/close state
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Determine whether the logged-in user is an Employer or Candidate
    const isEmployer = Boolean(
        user?.is_employer || user?.account_type === 'employer',
    );
    const isLoggedIn = Boolean(user);

    // 10-minute idle auto-logout: logs the user out if there is no mouse, keyboard, or scroll activity
    useEffect(() => {
        if (!isLoggedIn) {
            return;
        }

        const tenMinutes = 10 * 60 * 1000;
        let timer = setTimeout(() => {
            router.post('/logout');
        }, tenMinutes);

        // Reset the 10-minute countdown whenever the user interacts with the page
        function resetTimer() {
            clearTimeout(timer);
            timer = setTimeout(() => {
                router.post('/logout');
            }, tenMinutes);
        }

        const activityEvents = [
            'mousemove',
            'mousedown',
            'keydown',
            'scroll',
            'touchstart',
        ];
        activityEvents.forEach((eventName) => {
            window.addEventListener(eventName, resetTimer, { passive: true });
        });

        // Clean up timer and event listeners when leaving the layout
        return () => {
            clearTimeout(timer);
            activityEvents.forEach((eventName) => {
                window.removeEventListener(eventName, resetTimer);
            });
        };
    }, [isLoggedIn]);

    // If the visitor is NOT logged in (guest browsing /jobs), show the simple public dark navbar
    if (!user) {
        return (
            <div className="flex min-h-screen flex-col bg-white font-sans text-gray-900">
                <header className="bg-gray-800 text-white">
                    <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
                        <Link href="/" className="hover:underline">
                            <AppLogo />
                        </Link>

                        <nav className="flex items-center gap-4 text-sm">
                            <Link href="/jobs" className="hover:underline">
                                Jobs
                            </Link>
                            <Link href="/login" className="hover:underline">
                                Log in
                            </Link>
                            <Link
                                href="/register?type=candidate"
                                className="hover:underline"
                            >
                                Register
                            </Link>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
                    {children}
                </main>
            </div>
        );
    }

    // Build top navigation links separately for Employers vs Candidates
    const navLinks = isEmployer
        ? [
              { title: 'Dashboard', href: '/dashboard' },
              { title: 'Workspace', href: '/workspace' },
          ]
        : [
              { title: 'Dashboard', href: '/dashboard' },
              { title: 'My CV', href: '/cv-upload' },
              { title: 'Preparation', href: '/preparation' },
              { title: 'Jobs', href: '/jobs' },
          ];

    return (
        <div className="flex min-h-screen flex-col bg-white font-sans text-gray-900">
            {/* Solid Dark Student Top Navbar */}
            <header className="bg-gray-800 text-white">
                <div className="mx-auto flex h-12 max-w-4xl items-center justify-between gap-4 px-4">
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard" className="shrink-0">
                            <AppLogo />
                        </Link>

                        <nav className="hidden items-center gap-4 text-sm md:flex">
                            {navLinks.map((item) => {
                                const isActive = currentUrl.startsWith(
                                    item.href,
                                );

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={
                                            isActive
                                                ? 'font-semibold underline'
                                                : 'text-gray-200 hover:text-white hover:underline'
                                        }
                                    >
                                        {item.title}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Desktop Right Account Links */}
                    <div className="hidden items-center gap-4 text-sm md:flex">
                        <span className="text-gray-300">{user.name}</span>
                        <Link
                            href="/settings/profile"
                            className={
                                currentUrl.startsWith('/settings')
                                    ? 'font-semibold underline'
                                    : 'text-gray-200 hover:text-white hover:underline'
                            }
                        >
                            Settings
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="border border-gray-500 px-2.5 py-1 text-xs text-white hover:bg-gray-700"
                        >
                            Log out
                        </Link>
                    </div>

                    {/* Mobile Menu Toggle Button */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="border border-gray-500 px-2.5 py-1 text-xs text-white hover:bg-gray-700 md:hidden"
                        aria-label="Toggle navigation menu"
                    >
                        {mobileMenuOpen ? 'Close' : 'Menu'}
                    </button>
                </div>

                {/* Mobile Vertical Link List */}
                {mobileMenuOpen && (
                    <div className="space-y-2 border-t border-gray-700 bg-gray-800 px-4 py-3 text-sm md:hidden">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block py-1 ${
                                    currentUrl.startsWith(item.href)
                                        ? 'font-semibold text-white underline'
                                        : 'text-gray-200'
                                }`}
                            >
                                {item.title}
                            </Link>
                        ))}
                        <div className="border-t border-gray-700 pt-2">
                            <p className="pb-1 text-xs text-gray-300">
                                Signed in as {user.name} (
                                {isEmployer ? 'Employer' : 'Candidate'})
                            </p>
                            <Link
                                href="/settings/profile"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block py-1 text-gray-200"
                            >
                                Settings
                            </Link>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="mt-1 block py-1 text-left text-red-300"
                            >
                                Log out
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Page Content */}
            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
                {children}
            </main>
        </div>
    );
}
