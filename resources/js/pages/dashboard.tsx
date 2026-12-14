import { Head, Link, usePage } from '@inertiajs/react';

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

    const totalVacancies = organizations.reduce(
        (sum, o) => sum + o.vacancies_count,
        0,
    );

    return (
        <>
            <Head
                title={
                    isEmployer
                        ? 'Employer Dashboard - Aptivra'
                        : 'Candidate Dashboard - Aptivra'
                }
            />

            <div>
                {/* Header */}
                <h1 className="text-xl font-bold text-gray-900">
                    Welcome, {userName}
                </h1>
                <p className="mt-1 text-sm text-gray-600">
                    Role: {isEmployer ? 'Employer' : 'Candidate'}
                </p>

                <hr className="my-6 border-gray-300" />

                {/* ---------------- EMPLOYER DASHBOARD VIEW ---------------- */}
                {isEmployer ? (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-800">
                            <strong>My Companies:</strong>{' '}
                            {organizations.length} &nbsp;|&nbsp;{' '}
                            <strong>Total Vacancies:</strong> {totalVacancies}
                        </p>

                        <p className="text-sm text-gray-600">
                            Create your company profile, check admin approval
                            status, and post job vacancies in your workspace.
                        </p>

                        <div>
                            <Link
                                href="/workspace"
                                className="inline-block bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                            >
                                Open Employer Workspace
                            </Link>
                        </div>
                    </div>
                ) : (
                    /* ---------------- CANDIDATE DASHBOARD VIEW ---------------- */
                    <div>
                        {/* 1. My CV */}
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                My CV
                            </h2>

                            {cvDocument ? (
                                <div className="mt-2 space-y-1 text-sm text-gray-800">
                                    <p>
                                        <strong>File:</strong>{' '}
                                        {cvDocument.original_name} &nbsp;|&nbsp;{' '}
                                        <strong>Status:</strong>{' '}
                                        {cvDocument.status.replace('_', ' ')}{' '}
                                        &nbsp;|&nbsp; <strong>Expires:</strong>{' '}
                                        {formatDateTime(cvDocument.expires_at)}
                                    </p>
                                    {cvDocument.failure_reason && (
                                        <p className="text-red-700">
                                            {cvDocument.failure_reason}
                                        </p>
                                    )}
                                    <p className="pt-1">
                                        <Link
                                            href="/cv-upload"
                                            className="font-medium text-gray-900 underline hover:text-gray-700"
                                        >
                                            Manage CV &rarr;
                                        </Link>
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-2 space-y-2 text-sm text-gray-700">
                                    <p>No CV uploaded yet.</p>
                                    <Link
                                        href="/cv-upload"
                                        className="inline-block bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                                    >
                                        Upload CV
                                    </Link>
                                </div>
                            )}
                        </div>

                        <hr className="my-6 border-gray-300" />

                        {/* 2. Career Preparation */}
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Career Preparation
                            </h2>
                            <p className="mt-1 text-sm text-gray-600">
                                Practice technical MCQs across the supported
                                role categories:
                            </p>

                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-800">
                                {jobFamilies.map((family) => (
                                    <li key={family.id}>{family.name}</li>
                                ))}
                            </ul>

                            <div className="mt-3">
                                <Link
                                    href="/preparation"
                                    className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                                >
                                    Open Practice Quiz &rarr;
                                </Link>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-300" />

                        {/* 3. Latest Open Vacancies */}
                        <div>
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-bold text-gray-900">
                                    Latest Open Vacancies
                                </h2>
                                <Link
                                    href="/jobs"
                                    className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                                >
                                    View All Jobs &rarr;
                                </Link>
                            </div>

                            {recentJobs.length > 0 ? (
                                <div className="mt-3 overflow-x-auto">
                                    <table className="w-full border-collapse border border-gray-300 text-left text-sm">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="border border-gray-300 px-3 py-2">
                                                    Title
                                                </th>
                                                <th className="border border-gray-300 px-3 py-2">
                                                    Company
                                                </th>
                                                <th className="border border-gray-300 px-3 py-2">
                                                    Category
                                                </th>
                                                <th className="border border-gray-300 px-3 py-2">
                                                    Criteria
                                                </th>
                                                <th className="border border-gray-300 px-3 py-2">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentJobs.map((job) => (
                                                <tr key={job.id}>
                                                    <td className="border border-gray-300 px-3 py-2 font-medium text-gray-900">
                                                        {job.title ||
                                                            'Untitled Vacancy'}
                                                    </td>
                                                    <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                        {job.organization ||
                                                            'Company'}
                                                    </td>
                                                    <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                        {job.job_family ||
                                                            'General'}
                                                    </td>
                                                    <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                        {job.criteria_count}
                                                    </td>
                                                    <td className="border border-gray-300 px-3 py-2">
                                                        <Link
                                                            href={`/jobs/${job.id}`}
                                                            className="font-medium text-gray-900 underline"
                                                        >
                                                            View
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="mt-2 text-sm text-gray-600">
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
