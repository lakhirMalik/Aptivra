import { Link } from '@inertiajs/react';
import React from 'react';
import AppLogo from '@/components/app-logo';

// Simple Auth Layout for BS student viva defense.
// Used automatically by Inertia for all pages in resources/js/pages/auth/
// (e.g. Login, Register, Verify Email, Forgot Password).
// Design: 2-3 clean colors (white card, slate gray background, blue accents).
export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col justify-center bg-gray-50 py-12 font-sans sm:px-6 lg:px-8">
            <div className="text-center sm:mx-auto sm:w-full sm:max-w-md">
                {/* Application Logo linking back to homepage */}
                <Link
                    href="/"
                    className="inline-flex items-center justify-center"
                >
                    <AppLogo />
                </Link>

                {/* Page Title & Subtitle */}
                {title && (
                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
                        {title}
                    </h2>
                )}
                {description && (
                    <p className="mt-1 text-sm text-gray-600">{description}</p>
                )}
            </div>

            {/* Central White Card Container for the Auth Form */}
            <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="rounded-lg border border-gray-200 bg-white px-6 py-8 shadow-xs sm:px-10">
                    {children}
                </div>

                {/* Simple Footer Note */}
                <p className="mt-4 text-center text-xs text-gray-500">
                    &copy; 2026 Aptivra &bull; SZABIST Final Year Project
                </p>
            </div>
        </div>
    );
}
