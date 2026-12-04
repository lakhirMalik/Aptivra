import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Briefcase,
    Building2,
    Clock,
    FileText,
    UploadCloud,
} from 'lucide-react';

// Types for data supplied by DashboardController
type Org = {
    id: number;
    name: string;
    status: string;
    vacancies_count: number;
};

type CvDoc = {
    id: number;
    original_name: string;
    status: string;
    failure_reason: string | null;
    expires_at: string;
};

type RecentJob = {
    id: number;
    organization: string | null;
    job_family: string | null;
    title: string | null;
    criteria_count: number;
    published_at: string | null;
};

type Family = {
    id: number;
    name: string;
    slug: string;
};

type Props = {
    accountType: 'candidate' | 'employer';
    isEmployer: boolean;
    organizations: Org[];
    pendingCount: number | null;
    cvDocument: CvDoc | null;
    recentJobs: RecentJob[];
    jobFamilies: Family[];
};

// Formats UTC date string for display
const formatDateTime = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    });

// Main Dashboard Component
// Displays Candidate Dashboard or Employer Dashboard based on user role
export default function Dashboard({
    isEmployer,
    organizations,
    cvDocument,
    recentJobs,
    jobFamilies,
}: Props) {
    const { auth } = usePage<{ auth: { user: { name: string } } }>().props;
    const userName = auth.user.name;

    let cvBadgeStyle = 'border-green-200 bg-green-50 text-green-700';
    if (
        cvDocument?.status === 'infected' ||
        cvDocument?.status === 'scan_unavailable' ||
        cvDocument?.status === 'failed_unreadable'
    ) {
        cvBadgeStyle = 'border-red-200 bg-red-50 text-red-700';
    } else if (cvDocument?.status === 'needs_clarification') {
        cvBadgeStyle = 'border-yellow-200 bg-yellow-50 text-yellow-800';
    }

    return (
        <>
            <Head
                title={
                    isEmployer
                        ? 'Employer Dashboard - Aptivra'
                        : 'Candidate Dashboard - Aptivra'
                }
            />

            <div className="mx-auto max-w-5xl space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Welcome, {userName}
                        </h1>
                        <p className="text-sm text-gray-600">
                            {isEmployer
                                ? 'Employer Workspace & Job Vacancy Management'
                                : 'Candidate Dashboard for CV Upload, Career Prep, and Jobs'}
                        </p>
                    </div>

                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {isEmployer ? 'Employer Account' : 'Candidate Account'}
                    </span>
                </div>

                {/* ---------------- EMPLOYER DASHBOARD VIEW ---------------- */}
                {isEmployer ? (
                    <div className="space-y-6">
                        {/* Quick Overview Cards */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-md bg-blue-50 p-2 text-blue-600">
                                        <Building2 className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            My Companies
                                        </p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {organizations.length}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-md bg-gray-100 p-2 text-gray-700">
                                        <Briefcase className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            Total Vacancies Posted
                                        </p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {organizations.reduce(
                                                (sum, o) =>
                                                    sum + o.vacancies_count,
                                                0,
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Employer Action Box */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <h2 className="text-lg font-bold text-gray-900">
                                Manage Your Workspaces & Vacancies
                            </h2>
                            <p className="mt-1 text-sm text-gray-600">
                                Create an organization profile, set vacancy
                                criteria, and review candidate applications from
                                your dedicated workspace.
                            </p>

                            <div className="mt-5 flex flex-wrap gap-3">
                                <Link
                                    href="/workspace"
                                    className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                                >
                                    <Building2 className="size-4" /> Go to
                                    Employer Workspace
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* ---------------- CANDIDATE DASHBOARD VIEW ---------------- */
                    <div className="space-y-6">
                        {/* 1. CV Upload & Safety Status Card */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <FileText className="size-5 text-blue-600" />
                                    <h2 className="text-lg font-bold text-gray-900">
                                        My CV &amp; Safety Scan
                                    </h2>
                                </div>
                                {cvDocument && (
                                    <span
                                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase ${cvBadgeStyle}`}
                                    >
                                        {cvDocument.status.replace('_', ' ')}
                                    </span>
                                )}
                            </div>

                            {cvDocument ? (
                                <div className="mt-4 flex flex-col gap-4 rounded-md border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {cvDocument.original_name}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                                            <Clock className="size-3.5" />
                                            Auto-expires on{' '}
                                            {formatDateTime(
                                                cvDocument.expires_at,
                                            )}
                                        </p>
                                        {cvDocument.failure_reason && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {cvDocument.failure_reason}
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        href="/cv-upload"
                                        className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                    >
                                        Manage CV{' '}
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            ) : (
                                <div className="mt-4 rounded-md border border-dashed border-gray-300 p-6 text-center">
                                    <UploadCloud className="mx-auto size-8 text-gray-400" />
                                    <p className="mt-2 text-sm font-medium text-gray-700">
                                        No CV uploaded yet
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Upload your PDF or DOCX CV to scan it
                                        and extract your details.
                                    </p>
                                    <div className="mt-4">
                                        <Link
                                            href="/cv-upload"
                                            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            <UploadCloud className="size-3.5" />{' '}
                                            Upload CV
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Career Preparation */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                                <BookOpen className="size-5 text-blue-600" />
                                <h2 className="text-lg font-bold text-gray-900">
                                    Career Preparation &amp; Practice
                                </h2>
                            </div>
                            <p className="mt-2 text-sm text-gray-600">
                                Study required skills and practice multiple
                                choice quizzes for the 3 curated role families:
                            </p>

                            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                {jobFamilies.map((family) => (
                                    <div
                                        key={family.id}
                                        className="rounded-md border border-gray-200 bg-gray-50 p-3"
                                    >
                                        <p className="text-sm font-semibold text-gray-900">
                                            {family.name}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Study syllabus &amp; practice quiz
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 pt-2">
                                <Link
                                    href="/preparation"
                                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
                                >
                                    <BookOpen className="size-4" /> Start Career
                                    Preparation
                                </Link>
                            </div>
                        </div>

                        {/* 3. Recent Job Vacancies */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <Briefcase className="size-5 text-blue-600" />
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Latest Open Vacancies
                                    </h2>
                                </div>
                                <Link
                                    href="/jobs"
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                                >
                                    View All Jobs &rarr;
                                </Link>
                            </div>

                            {recentJobs.length > 0 ? (
                                <div className="mt-4 divide-y divide-gray-100">
                                    {recentJobs.map((job) => (
                                        <div
                                            key={job.id}
                                            className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div>
                                                <p className="font-semibold text-gray-900">
                                                    {job.title ||
                                                        'Untitled Vacancy'}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {job.organization} &bull;{' '}
                                                    {job.job_family} &bull;{' '}
                                                    {job.criteria_count}{' '}
                                                    Criteria
                                                </p>
                                            </div>
                                            <Link
                                                href={`/jobs/${job.id}`}
                                                className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                            >
                                                View Details
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-4 text-xs text-gray-500">
                                    No open vacancies posted yet.
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
