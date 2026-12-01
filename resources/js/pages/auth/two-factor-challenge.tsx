import { Head, setLayoutProps, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

// Two-Factor Authentication Challenge Page
// Shown during login if the user enabled 2FA on their account.
export default function TwoFactorChallenge() {
    const [useRecoveryCode, setUseRecoveryCode] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            code: '',
            recovery_code: '',
        });

    setLayoutProps({
        title: useRecoveryCode ? 'Recovery code' : 'Two-factor code',
        description: useRecoveryCode
            ? 'Enter one of your backup recovery codes.'
            : 'Enter the 6-digit code from your authenticator app.',
    });

    // Switch between 6-digit app code and backup recovery code
    function toggleMode() {
        setUseRecoveryCode(!useRecoveryCode);
        clearErrors();
        reset();
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post('/two-factor-challenge');
    }

    return (
        <>
            <Head title="Two-factor authentication" />

            <form onSubmit={handleSubmit} className="space-y-4">
                {useRecoveryCode ? (
                    <div>
                        <label
                            htmlFor="recovery_code"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Recovery Code
                        </label>
                        <input
                            id="recovery_code"
                            name="recovery_code"
                            type="text"
                            value={data.recovery_code}
                            onChange={(e) =>
                                setData('recovery_code', e.target.value)
                            }
                            required
                            autoFocus
                            placeholder="Enter recovery code"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                        />
                        {errors.recovery_code && (
                            <p className="mt-1 text-xs text-red-600">
                                {errors.recovery_code}
                            </p>
                        )}
                    </div>
                ) : (
                    <div>
                        <label
                            htmlFor="code"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Authentication Code
                        </label>
                        <input
                            id="code"
                            name="code"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                            required
                            autoFocus
                            placeholder="123456"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-center text-base tracking-widest text-gray-900 focus:border-blue-600 focus:outline-hidden"
                        />
                        {errors.code && (
                            <p className="mt-1 text-xs text-red-600">
                                {errors.code}
                            </p>
                        )}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {processing ? 'Verifying...' : 'Continue'}
                </button>

                <div className="text-center">
                    <button
                        type="button"
                        onClick={toggleMode}
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        {useRecoveryCode
                            ? 'Use authenticator code instead'
                            : 'Use a recovery code instead'}
                    </button>
                </div>
            </form>
        </>
    );
}
