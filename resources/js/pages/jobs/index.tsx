import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Briefcase, Building2 } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { dashboard, login, register } from '@/routes';

// Type definitions for job vacancies
interface VacancyItem {
    id: number;
    organization: string | null;
    job_family: string | null;
    job_family_slug: string | null;
    title: string | null;
    description: string | null;
    criteria_count: number;
    published_at: string | null;
}

interface Family {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    vacancies: VacancyItem[];
    jobFamilies: Family[];
    selectedFamily: string | null;
}

// Format date for simple display
const formatDate = (iso: string | null) =>
    iso
        ? new Date(iso).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : null;

// Public Jobs Browse Page
// Accessible by both guests and candidates to explore open vacancies
export default function JobsIndex({
    vacancies,
    jobFamilies,
    selectedFamily,
}: Props) {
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
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Head title="Browse Vacancies - Aptivra" />

            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2">
                        <AppLogo />
                    </Link>

                    <div className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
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

            {/* Main Content */}
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
                {/* Header & Back Link */}
                <div className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Explore Open Job Vacancies
                        </h1>
                        <p className="text-sm text-gray-600">
                            Transparent positions with clear required and
                            preferred criteria.
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                        <ArrowLeft className="size-4" /> Home
                    </Link>
                </div>

                {/* Filter Tabs by Role Family */}
                <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-700">
                        Filter by Role Category:
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/jobs"
                            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                                selectedFamily === null || selectedFamily === ''
                                    ? 'bg-blue-600 text-white'
                                    : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            All Categories
                        </Link>
                        {jobFamilies.map((f) => {
                            const isSelected = selectedFamily === f.slug;
                            return (
                                <Link
                                    key={f.id}
                                    href={`/jobs?family=${f.slug}`}
                                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                                        isSelected
                                            ? 'bg-blue-600 text-white'
                                            : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {f.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Job Cards List */}
                {vacancies.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
                        <Briefcase className="mx-auto size-10 text-gray-400" />
                        <h3 className="mt-2 text-base font-semibold text-gray-900">
                            No published vacancies found
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-xs text-gray-500">
                            {auth.user
                                ? 'No jobs match this filter currently. You can practice skills in Career Preparation or upload your CV.'
                                : 'No jobs currently posted in this category. Register as a candidate to prepare your profile.'}
                        </p>
                        <div className="mt-4">
                            {auth.user ? (
                                <Link
                                    href="/preparation"
                                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                    Go to Career Prep
                                </Link>
                            ) : (
                                <Link
                                    href="/register?type=candidate"
                                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                    Register as Candidate
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {vacancies.map((v) => (
                            <div
                                key={v.id}
                                className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5 shadow-xs transition-colors hover:border-blue-400"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                            {v.job_family ?? 'General'}
                                        </span>
                                        {v.published_at && (
                                            <span className="text-[11px] text-gray-400">
                                                {formatDate(v.published_at)}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-3 line-clamp-1 text-base font-bold text-gray-900">
                                        {v.title}
                                    </h3>

                                    <div className="mt-1 flex items-center gap-1 text-xs text-gray-600">
                                        <Building2 className="size-3.5 shrink-0 text-gray-400" />
                                        <span>
                                            {v.organization || 'Company'}
                                        </span>
                                    </div>

                                    <p className="mt-3 line-clamp-2 text-xs text-gray-600">
                                        {v.description ||
                                            'No description provided.'}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3">
                                    <span className="text-xs text-gray-500">
                                        {v.criteria_count} Skill criteria
                                    </span>
                                    <Link
                                        href={`/jobs/${v.id}`}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                                    >
                                        View Details &rarr;
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
