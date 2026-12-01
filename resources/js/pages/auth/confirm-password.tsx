import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

// Confirm Password Page
// Shown before sensitive actions (like opening security settings) to double-check the user's password.
export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        post('/user/confirm-password', {
            onSuccess: () => reset('password'),
        });
    }

    return (
        <>
            <Head title="Confirm password" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        autoFocus
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                    />
                    {errors.password && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.password}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    data-test="confirm-password-button"
                    className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {processing ? 'Checking...' : 'Confirm Password'}
                </button>
            </form>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Confirm password',
    description:
        'This is a secure area. Please confirm your password before continuing.',
};
