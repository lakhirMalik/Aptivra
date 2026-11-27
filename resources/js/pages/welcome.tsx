import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Building2,
    CheckCircle2,
    User,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { dashboard, login, register } from '@/routes';

// Landing Page (Welcome)
// Designed simply for viva demonstration: 2-3 colors (white, slate gray, blue),
// clear layout, and distinct pathways for Candidates and Employers.
export default function Welcome() {
    // Read authenticated user state from Inertia props
    const { auth } = usePage<{
        auth: {
            user?: {
                name: string;
                account_type?: string;
                is_employer?: boolean;
            };
        };
    }>().props;

    const isEmployer = Boolean(
        auth.user?.is_employer || auth.user?.account_type === 'employer',
    );

    return (
        <div className="flex min-h-screen flex-col bg-gray-50 font-sans text-gray-900">
            <Head title="Aptivra - Career Development & Recruitment" />

            {/* Navigation Header */}
            <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    {/* App Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <AppLogo />
                    </Link>

                    {/* Navigation Links */}
                    <nav className="flex items-center gap-3">
                        <Link
                            href="/jobs"
                            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        >
                            <Briefcase className="size-4 text-gray-500" />
                            Browse Jobs
                        </Link>

                        {/* If user is logged in, show Dashboard button; otherwise show Login / Register */}
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                            >
                                Go to {isEmployer ? 'Workspace' : 'Dashboard'}
                                <ArrowRight className="size-4" />
                            </Link>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href={login()}
                                    className="rounded-md border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1">
                <section className="border-b border-gray-200 bg-white py-16 sm:py-20">
                    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
                        <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            BSCS Final Year Project &bull; SZABIST
                        </span>

                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
                            Career Development &amp; Evidence-Based Recruitment
                        </h1>

                        <p className="mx-auto mt-4 max-w-2xl text-base text-gray-600 sm:text-lg">
                            A transparent platform connecting candidates and
                            employers through objective criteria, safe private
                            CV parsing, and career preparation.
                        </p>

                        {/* Main Call to Action buttons */}
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/jobs"
                                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                            >
                                <Briefcase className="size-4" />
                                Browse Open Jobs
                            </Link>
                            {!auth.user && (
                                <Link
                                    href={register()}
                                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Create Free Account
                                </Link>
                            )}
                        </div>
                    </div>
                </section>

                {/* Two Distinct User Portals: Candidate vs Employer */}
                <section className="py-12 sm:py-16">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-bold text-gray-900">
                                Choose Your Role
                            </h2>
                            <p className="mt-1 text-sm text-gray-600">
                                Aptivra provides separate, dedicated features
                                for candidates and employers.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Candidate Portal Box */}
                            <div className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-xs transition-colors hover:border-blue-400">
                                <div>
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                                            <User className="size-6" />
                                        </div>
                                        <div>
                                            <span className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
                                                For Job Seekers
                                            </span>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Candidate Workspace
                                            </h3>
                                        </div>
                                    </div>

                                    <p className="mb-4 text-sm text-gray-600">
                                        Upload your CV safely, study role
                                        criteria, practice technical MCQs, and
                                        apply for open positions.
                                    </p>

                                    <ul className="space-y-2.5 text-sm text-gray-700">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-blue-600" />
                                            <span>
                                                Private CV safety scan with
                                                24-hour retention
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-blue-600" />
                                            <span>
                                                Career Prep: Frontend, Backend,
                                                &amp; Data Analysis
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-blue-600" />
                                            <span>
                                                Practice technical quiz
                                                questions with instant feedback
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-blue-600" />
                                            <span>
                                                Apply to verified vacancies with
                                                transparent criteria
                                            </span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="mt-6 border-t border-gray-100 pt-4">
                                    <Link
                                        href={
                                            auth.user
                                                ? isEmployer
                                                    ? '/workspace'
                                                    : '/dashboard'
                                                : '/register?type=candidate'
                                        }
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                                    >
                                        {auth.user
                                            ? 'Enter Candidate Dashboard'
                                            : 'Join as Candidate'}
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Employer Portal Box */}
                            <div className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-xs transition-colors hover:border-gray-400">
                                <div>
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="rounded-lg bg-gray-100 p-2.5 text-gray-700">
                                            <Building2 className="size-6" />
                                        </div>
                                        <div>
                                            <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                                For Recruiters &amp; Companies
                                            </span>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Employer Workspace
                                            </h3>
                                        </div>
                                    </div>

                                    <p className="mb-4 text-sm text-gray-600">
                                        Register your company, post structured
                                        job vacancies, and manage applicant
                                        criteria.
                                    </p>

                                    <ul className="space-y-2.5 text-sm text-gray-700">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-gray-700" />
                                            <span>
                                                Company organization profile
                                                &amp; admin approval
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-gray-700" />
                                            <span>
                                                Publish versioned job vacancies
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-gray-700" />
                                            <span>
                                                Define explicit required &amp;
                                                preferred skills
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle2 className="size-4 shrink-0 text-gray-700" />
                                            <span>
                                                Human-in-the-loop review without
                                                black-box AI bias
                                            </span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="mt-6 border-t border-gray-100 pt-4">
                                    <Link
                                        href={
                                            auth.user
                                                ? '/workspace'
                                                : '/register?type=employer'
                                        }
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                    >
                                        {auth.user
                                            ? 'Enter Employer Workspace'
                                            : 'Register as Employer'}
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Simple Student Footer */}
            <footer className="border-t border-gray-200 bg-white py-6 text-center text-xs text-gray-500">
                <p>
                    &copy; 2026 Aptivra &bull; SZABIST University BSCS Final
                    Year Project
                </p>
                <p className="mt-1">
                    Developed for Career Development and Evidence-Based
                    Candidate Evaluation
                </p>
            </footer>
        </div>
    );
}
