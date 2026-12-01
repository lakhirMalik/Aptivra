import { Head } from '@inertiajs/react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { Appearance as AppearanceMode } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';

// Appearance Settings Page
// Lets the user switch between Light, Dark, or System color mode.
export default function Appearance() {
    const { appearance, updateAppearance } = useAppearance();

    const options: {
        value: AppearanceMode;
        label: string;
        icon: typeof Sun;
    }[] = [
        { value: 'light', label: 'Light', icon: Sun },
        { value: 'dark', label: 'Dark', icon: Moon },
        { value: 'system', label: 'System', icon: Monitor },
    ];

    return (
        <>
            <Head title="Appearance settings" />

            <div className="space-y-4">
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        Appearance
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Choose how Aptivra looks on your device.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {options.map((item) => {
                        const Icon = item.icon;
                        const isSelected = appearance === item.value;

                        return (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => updateAppearance(item.value)}
                                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium ${
                                    isSelected
                                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <Icon className="size-4" />
                                <span>{item.label}</span>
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
