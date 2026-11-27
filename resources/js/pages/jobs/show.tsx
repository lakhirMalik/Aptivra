import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    CheckCircle,
    FileText,
    LogIn,
    Sparkles,
    User as UserIcon,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { dashboard, login, register } from '@/routes';

// Type definitions for criteria and vacancy details
interface Criterion {
    text: string;
    type: 'required' | 'preferred';
}

interface VacancyDetail {
    id: number;
    organization: string | null;
    job_family: string | null;
    version: number;
    title: string;
    description: string;
    criteria: Criterion[];
    published_at: string | null;
}

interface Props {
    vacancy: VacancyDetail;
}

// Format date helper
const formatDate = (iso: string | null) =>
    iso
        ? new Date(iso).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : null;

// Single Job Vacancy Details Page
// Displays transparent required and preferred criteria, plus application action
export default function JobShow({ vacancy }: Props) {
    const { auth } = usePage<{
        auth: {
            user?: {
                name: string;
                account_type?: string;
                is_employer?: boolean;
            };
        };
    }>().props;

    const isGuest = !auth.user;
    const isEmployer = Boolean(
        auth.user?.is_employer || auth.user?.account_type === 'employer',
    );

    // Split criteria into required and preferred
    const requiredCriteria = vacancy.criteria.filter(
        (c) => c.type === 'required',
    );
    const preferredCriteria = vacancy.criteria.filter(
        (c) => c.type === 'preferred',
    );

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Head title={`${vacancy.title} - Aptivra`} />

            {/* Top Navigation */}
            <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2">
                        <AppLogo />
                    </Link>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/jobs"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-blue-600"
                        >
                            <ArrowLeft className="size-3.5" /> All Jobs
                        </Link>

                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                Back to {isEmployer ? 'Workspace' : 'Dashboard'}
                            </Link>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href={login()}
                                    className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left Column (2 Cols): Job Details & Criteria */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Job Overview Card */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
                                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                    {vacancy.job_family ?? 'General'}
                                </span>
                                {vacancy.published_at && (
                                    <span className="text-xs text-gray-500">
                                        Published on{' '}
                                        {formatDate(vacancy.published_at)}
                                    </span>
                                )}
                            </div>

                            <h1 className="mt-4 text-2xl font-bold text-gray-900">
                                {vacancy.title}
                            </h1>

                            <div className="mt-2 flex items-center gap-1.5 text-sm font-medium text-gray-600">
                                <Building2 className="size-4 text-gray-400" />
                                <span>
                                    {vacancy.organization || 'Hiring Company'}
                                </span>
                            </div>

                            <div className="mt-6">
                                <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                    Job Description
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-gray-700">
                                    {vacancy.description}
                                </p>
                            </div>
                        </div>

                        {/* Criteria Card */}
                        <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            {/* Required Criteria */}
                            <div>
                                <h2 className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                                    <CheckCircle className="size-4 text-blue-600" />
                                    Required Criteria ({requiredCriteria.length}
                                    )
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Must-have skills for this vacancy:
                                </p>

                                <ul className="mt-3 space-y-2">
                                    {requiredCriteria.map((criterion, i) => (
                                        <li
                                            key={i}
                                            className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800"
                                        >
                                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                                Required
                                            </span>
                                            <span>{criterion.text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Preferred Criteria */}
                            {preferredCriteria.length > 0 && (
                                <div className="border-t border-gray-100 pt-5">
                                    <h2 className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                                        <Sparkles className="size-4 text-yellow-600" />
                                        Preferred Criteria (
                                        {preferredCriteria.length})
                                    </h2>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        Nice-to-have bonus skills:
                                    </p>

                                    <ul className="mt-3 space-y-2">
                                        {preferredCriteria.map(
                                            (criterion, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800"
                                                >
                                                    <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-[11px] font-semibold text-yellow-800">
                                                        Preferred
                                                    </span>
                                                    <span>
                                                        {criterion.text}
                                                    </span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Application Actions */}
                    <div className="space-y-6">
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <h2 className="text-base font-bold text-gray-900">
                                Application Status
                            </h2>
                            <p className="mt-1 text-xs text-gray-600">
                                Evidence-based application using your uploaded
                                CV.
                            </p>

                            <div className="mt-4 border-t border-gray-100 pt-4">
                                {isGuest ? (
                                    <div className="space-y-3">
                                        <p className="text-xs text-gray-600">
                                            Please sign in with your candidate
                                            account to submit an application.
                                        </p>
                                        <Link
                                            href={login()}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                                        >
                                            <LogIn className="size-4" /> Log in
                                            to Apply
                                        </Link>
                                        <Link
                                            href="/register?type=candidate"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                        >
                                            <UserIcon className="size-4" />{' '}
                                            Register as Candidate
                                        </Link>
                                    </div>
                                ) : isEmployer ? (
                                    <div className="rounded-md bg-gray-100 p-3 text-xs text-gray-700">
                                        You are logged in as an{' '}
                                        <strong>Employer</strong>. Employers
                                        cannot apply to vacancies.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <p className="text-xs text-gray-600">
                                            You are logged in as a{' '}
                                            <strong>Candidate</strong>. Ensure
                                            your CV is uploaded before applying.
                                        </p>
                                        <Link
                                            href="/cv-upload"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                                        >
                                            <FileText className="size-4" />{' '}
                                            Check / Upload My CV
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Candidate Career Prep Reminder */}
                        {!isEmployer && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-5">
                                <h3 className="text-xs font-bold text-blue-900 uppercase">
                                    Preparation Tip
                                </h3>
                                <p className="mt-1 text-xs text-blue-800">
                                    Want to practice technical questions for
                                    this role family before an interview?
                                </p>
                                <div className="mt-3">
                                    <Link
                                        href="/preparation"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 underline hover:text-blue-900"
                                    >
                                        Practice {vacancy.job_family ?? 'Role'}{' '}
                                        Questions &rarr;
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
