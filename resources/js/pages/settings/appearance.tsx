import { Head } from '@inertiajs/react';
import type { Appearance as AppearanceMode } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';

// Appearance Settings Page
// Lets the user switch between Light, Dark, or System color mode.
export default function Appearance() {
    const { appearance, updateAppearance } = useAppearance();

    const options: {
        value: AppearanceMode;
        label: string;
    }[] = [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'system', label: 'System' },
    ];

    return (
        <>
            <Head title="Appearance settings" />

            <div className="space-y-4">
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Appearance
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Choose how Aptivra looks on your device.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {options.map((item) => {
                        const isSelected = appearance === item.value;

                        return (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => updateAppearance(item.value)}
                                className={`rounded border px-4 py-2 text-sm font-medium ${
                                    isSelected
                                        ? 'border-gray-900 bg-gray-900 text-white'
                                        : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-100'
                                }`}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings/profile' },
        { title: 'Appearance', href: '/settings/appearance' },
    ],
};
