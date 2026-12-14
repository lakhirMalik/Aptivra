import { Link } from '@inertiajs/react';
import React from 'react';
import AppLogo from '@/components/app-logo';

// Shared layout for login, register, and password pages.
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
        <div className="flex min-h-screen flex-col justify-center bg-white py-10 font-sans text-gray-900 sm:px-6 lg:px-8">
            <div className="text-center sm:mx-auto sm:w-full sm:max-w-md">
                {/* Application Logo linking back to homepage */}
                <Link
                    href="/"
                    className="inline-flex items-center justify-center text-gray-900 hover:underline"
                >
                    <AppLogo />
                </Link>

                {/* Page Title & Subtitle */}
                {title && (
                    <h2 className="mt-3 text-xl font-bold text-gray-900">
                        {title}
                    </h2>
                )}
                {description && (
                    <p className="mt-1 text-sm text-gray-600">{description}</p>
                )}
            </div>

            {/* Simple Bordered Auth Form Box */}
            <div className="mt-5 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="border border-gray-300 bg-white p-6">
                    {children}
                </div>
            </div>
        </div>
    );
}
