import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Briefcase,
    Building2,
    FileText,
    LayoutGrid,
    LogOut,
    Menu,
    Settings,
    X,
} from 'lucide-react';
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
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const page = usePage<{ auth: { user?: SharedUser | null } }>();
    const user = page.props.auth.user ?? null;
    const currentUrl = page.url;

    // Controls mobile sidebar menu open/close state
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

    // If the visitor is NOT logged in (guest browsing /jobs), show a simple public header
    if (!user) {
        return (
            <div className="flex min-h-screen flex-col bg-gray-50 font-sans text-gray-900">
                <header className="border-b border-gray-200 bg-white">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2">
                            <AppLogo />
                        </Link>

                        <nav className="flex items-center gap-3">
                            <Link
                                href="/jobs"
                                className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            >
                                Browse Jobs
                            </Link>
                            <Link
                                href="/login"
                                className="rounded-md border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/register?type=candidate"
                                className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Register
                            </Link>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
                    {children}
                </main>
            </div>
        );
    }

    // Build sidebar navigation links separately for Employers vs Candidates
    const navLinks = isEmployer
        ? [
              { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
              {
                  title: 'Employer Workspace',
                  href: '/workspace',
                  icon: Building2,
              },
          ]
        : [
              { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
              {
                  title: 'My CV & Safety Scan',
                  href: '/cv-upload',
                  icon: FileText,
              },
              {
                  title: 'Career Preparation',
                  href: '/preparation',
                  icon: BookOpen,
              },
              { title: 'Browse Jobs', href: '/jobs', icon: Briefcase },
          ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Desktop Left Sidebar */}
            <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 bg-white md:flex">
                <div className="flex h-16 items-center border-b border-gray-200 px-5">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <AppLogo />
                    </Link>
                </div>

                {/* Role-specific Navigation Links */}
                <nav className="flex-1 space-y-1 p-4">
                    {navLinks.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentUrl.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                                    isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{item.title}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Account Info, Settings & Logout */}
                <div className="space-y-2 border-t border-gray-200 p-4">
                    <div className="px-2 pb-1">
                        <p className="truncate text-sm font-semibold text-gray-900">
                            {user.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                            {user.email}
                        </p>
                        <span className="mt-1 inline-block rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                            {isEmployer ? 'Employer' : 'Candidate'}
                        </span>
                    </div>

                    <Link
                        href="/settings/profile"
                        className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                            currentUrl.startsWith('/settings')
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        <Settings className="size-4 shrink-0" />
                        <span>Settings</span>
                    </Link>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        <LogOut className="size-4 shrink-0" />
                        <span>Log out</span>
                    </Link>
                </div>
            </aside>

            {/* Right Column: Top Bar + Page Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Top Bar (Breadcrumbs + Mobile Menu Button) */}
                <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="rounded-md p-1.5 text-gray-600 hover:bg-gray-100 md:hidden"
                            aria-label="Toggle navigation menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>

                        {/* Simple Breadcrumb Trail */}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            {breadcrumbs.map((crumb, index) => (
                                <span
                                    key={`${crumb.title}-${index}`}
                                    className="flex items-center gap-2"
                                >
                                    {index > 0 && (
                                        <span className="text-gray-400">/</span>
                                    )}
                                    <Link
                                        href={crumb.href}
                                        className={
                                            index === breadcrumbs.length - 1
                                                ? 'font-semibold text-gray-900'
                                                : 'hover:text-blue-600'
                                        }
                                    >
                                        {crumb.title}
                                    </Link>
                                </span>
                            ))}
                        </div>
                    </div>
                </header>

                {/* Mobile Dropdown Navigation (only visible on small screens when opened) */}
                {mobileMenuOpen && (
                    <div className="space-y-1 border-b border-gray-200 bg-white p-4 md:hidden">
                        {navLinks.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                >
                                    <Icon className="size-4" />
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}
                        <Link
                            href="/settings/profile"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        >
                            <Settings className="size-4" />
                            <span>Settings</span>
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                            <LogOut className="size-4" />
                            <span>Log out</span>
                        </Link>
                    </div>
                )}

                {/* Main Page Content */}
                <main className="flex-1 p-4 sm:p-6">{children}</main>
            </div>
        </div>
    );
}
