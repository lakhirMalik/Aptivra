import { createInertiaApp } from '@inertiajs/react';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Aptivra';

// Main Inertia React entry point.
// Automatically wraps pages with the right layout based on page name:
// - welcome -> no wrapper
// - auth/* -> AuthLayout
// - settings/* -> AppLayout + SettingsLayout
// - everything else -> AppLayout
void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    progress: {
        color: '#2563EB',
    },
});

// Apply saved light/dark appearance on startup
initializeTheme();
