import { Head, Link, usePage } from '@inertiajs/react';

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
        : '—';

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

    return (
        <>
            <Head title="Open Jobs - Aptivra" />

            <div className="space-y-5">
                {/* Header & Back Link */}
                <div className="flex flex-col gap-2 border-b border-gray-300 pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Open Jobs
                        </h1>
                        <p className="text-sm text-gray-600">
                            Published vacancies and their required criteria.
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                    >
                        &larr; Home
                    </Link>
                </div>

                {/* Inline Category Filter Links */}
                <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-semibold text-gray-800">
                        Category:
                    </span>
                    <Link
                        href="/jobs"
                        className={
                            selectedFamily === null || selectedFamily === ''
                                ? 'font-bold text-gray-900 underline'
                                : 'text-gray-700 hover:underline'
                        }
                    >
                        All
                    </Link>
                    {jobFamilies.map((f) => {
                        const isSelected = selectedFamily === f.slug;
                        return (
                            <Link
                                key={f.id}
                                href={`/jobs?family=${f.slug}`}
                                className={
                                    isSelected
                                        ? 'font-bold text-gray-900 underline'
                                        : 'text-gray-700 hover:underline'
                                }
                            >
                                {f.name}
                            </Link>
                        );
                    })}
                </div>

                {/* Job Table */}
                {vacancies.length === 0 ? (
                    <div className="space-y-2 border border-gray-300 p-5 text-sm text-gray-700">
                        <p className="font-semibold text-gray-900">
                            No published vacancies found.
                        </p>
                        <p>
                            {auth.user
                                ? 'No jobs match this category yet. You can practice technical MCQs or upload your CV.'
                                : 'No jobs posted in this category yet. Register as a candidate to get started.'}
                        </p>
                        <div className="pt-1">
                            {auth.user ? (
                                <Link
                                    href="/preparation"
                                    className="inline-block bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                                >
                                    Go to Preparation
                                </Link>
                            ) : (
                                <Link
                                    href="/register?type=candidate"
                                    className="inline-block bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                                >
                                    Register as Candidate
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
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
                                        Published
                                    </th>
                                    <th className="border border-gray-300 px-3 py-2">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {vacancies.map((v) => (
                                    <tr key={v.id}>
                                        <td className="border border-gray-300 px-3 py-2 font-medium text-gray-900">
                                            {v.title || 'Untitled Vacancy'}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                            {v.organization || 'Company'}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                            {v.job_family ?? 'General'}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                            {v.criteria_count}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                            {formatDate(v.published_at)}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2">
                                            <Link
                                                href={`/jobs/${v.id}`}
                                                className="font-medium text-gray-900 underline"
                                            >
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

JobsIndex.layout = {
    breadcrumbs: [{ title: 'Browse Jobs', href: '/jobs' }],
};
