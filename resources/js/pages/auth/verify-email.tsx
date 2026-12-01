import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    status?: string;
};

// Email Verification Notice Page
// Shown automatically when a logged-in user has not verified their email yet.
export default function VerifyEmail({ status }: Props) {
    // Empty useForm used to send a POST request to resend the verification email
    const { post, processing } = useForm({});

    // Ask Laravel to send a new verification link to the user's email
    function handleResend(e: FormEvent) {
        e.preventDefault();
        post('/email/verification-notification');
    }

    return (
        <>
            <Head title="Verify Email" />

            <div className="space-y-4">
                <p className="text-sm text-gray-600">
                    Before you can use your account, please open your email
                    inbox and click the verification link we sent you.
                </p>

                {/* Confirmation message shown after clicking Resend */}
                {status === 'verification-link-sent' && (
                    <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        A new verification link has been sent to your email
                        address.
                    </div>
                )}

                <form onSubmit={handleResend} className="space-y-3">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {processing
                            ? 'Sending email...'
                            : 'Resend Verification Email'}
                    </button>

                    <div className="text-center">
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="text-sm font-medium text-gray-600 hover:text-gray-900 hover:underline"
                        >
                            Log out
                        </Link>
                    </div>
                </form>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Verify your email address',
    description: 'Check your inbox (or storage/logs/laravel.log locally)',
};
