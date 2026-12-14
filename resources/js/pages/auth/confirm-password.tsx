import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

// Confirm Password Page
// Shown before sensitive actions (like opening security settings) to double-check the user's password.
export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });
    const [clientPasswordError, setClientPasswordError] = useState<string>('');

    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        if (!data.password) {
            setClientPasswordError('Please enter your password.');
            return;
        }

        setClientPasswordError('');
        post('/user/confirm-password', {
            onSuccess: () => reset('password'),
        });
    }

    const passwordError = clientPasswordError || errors.password;

    return (
        <>
            <Head title="Confirm password" />

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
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
                        onChange={(e) => {
                            setData('password', e.target.value);
                            setClientPasswordError('');
                        }}
                        required
                        autoFocus
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                    />
                    {passwordError && (
                        <p className="mt-1 text-xs text-red-600">
                            {passwordError}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    data-test="confirm-password-button"
                    className="w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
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
