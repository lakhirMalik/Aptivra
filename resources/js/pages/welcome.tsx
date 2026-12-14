import { Head, Link, usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { dashboard, login, register } from '@/routes';

// Landing Page (Welcome)
export default function Welcome() {
    const { auth } = usePage<{
        auth: {
            user?: {
                name: string;
                account_type?: string;
                is_employer?: boolean;
                is_admin?: boolean;
            };
        };
    }>().props;

    const isEmployer = Boolean(
        auth.user?.is_employer || auth.user?.account_type === 'employer',
    );
    const canOpenWorkspace = Boolean(isEmployer || auth.user?.is_admin);

    return (
        <div className="flex min-h-screen flex-col bg-white font-sans text-gray-900">
            <Head title="Aptivra - Job Portal & CV Checker" />

            {/* Top Navbar */}
            <header className="bg-gray-800 text-white">
                <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
                    <Link href="/" className="hover:underline">
                        <AppLogo />
                    </Link>

                    <nav className="flex items-center gap-4 text-sm">
                        <Link href="/jobs" className="hover:underline">
                            Jobs
                        </Link>

                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="hover:underline"
                            >
                                {isEmployer ? 'Workspace' : 'Dashboard'}
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="hover:underline"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="hover:underline"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
                {/* Intro Section */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Aptivra &mdash; Job Portal &amp; CV Checker
                    </h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Upload your CV for malware scan and text extraction,
                        practice technical MCQs, and browse job openings posted
                        by employers.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                            href="/jobs"
                            className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                        >
                            Browse Jobs
                        </Link>
                        {!auth.user && (
                            <Link
                                href={register()}
                                className="border border-gray-400 bg-white px-3.5 py-1.5 text-sm text-gray-900 hover:bg-gray-100"
                            >
                                Register
                            </Link>
                        )}
                    </div>
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Candidates Section */}
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        For Candidates
                    </h2>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                        <li>
                            Private CV malware scan and text extraction
                            (auto-deletes after 24 hours)
                        </li>
                        <li>
                            Career preparation for Frontend, Backend, and Data
                            Analysis
                        </li>
                        <li>
                            Technical MCQ practice quiz with immediate score
                        </li>
                        <li>
                            Browse open vacancies and view required criteria
                        </li>
                    </ul>
                    <div className="mt-3">
                        {auth.user && isEmployer ? (
                            <span className="text-xs text-gray-600">
                                Signed in as Employer
                            </span>
                        ) : (
                            <Link
                                href={
                                    auth.user
                                        ? '/dashboard'
                                        : '/register?type=candidate'
                                }
                                className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                            >
                                {auth.user
                                    ? 'Open Candidate Dashboard'
                                    : 'Register as Candidate'}{' '}
                                &rarr;
                            </Link>
                        )}
                    </div>
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Employers Section */}
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        For Employers
                    </h2>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                        <li>Register company profile for admin approval</li>
                        <li>Create and publish versioned job vacancies</li>
                        <li>List required and preferred criteria</li>
                        <li>Open or close active job listings</li>
                    </ul>
                    <div className="mt-3">
                        {auth.user && !canOpenWorkspace ? (
                            <span className="text-xs text-gray-600">
                                Employer account required for workspace access
                            </span>
                        ) : (
                            <Link
                                href={
                                    auth.user
                                        ? '/workspace'
                                        : '/register?type=employer'
                                }
                                className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                            >
                                {auth.user
                                    ? 'Open Employer Workspace'
                                    : 'Register as Employer'}{' '}
                                &rarr;
                            </Link>
                        )}
                    </div>
                </div>

                <hr className="my-6 border-gray-300" />

                <footer className="text-xs text-gray-600">
                    Aptivra &mdash; BSCS Final Year Project
                </footer>
            </main>
        </div>
    );
}
