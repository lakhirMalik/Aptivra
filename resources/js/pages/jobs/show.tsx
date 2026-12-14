import { Head, Link, usePage } from '@inertiajs/react';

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
// Displays required and preferred job criteria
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
        <>
            <Head title={`${vacancy.title} - Aptivra`} />

            <div>
                <div>
                    <Link
                        href="/jobs"
                        className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                    >
                        &larr; Back to Jobs
                    </Link>
                </div>

                {/* Title & Overview */}
                <div className="mt-4">
                    <h1 className="text-xl font-bold text-gray-900">
                        {vacancy.title}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        {vacancy.organization || 'Company'} &nbsp;|&nbsp;{' '}
                        {vacancy.job_family ?? 'General'}
                        {vacancy.published_at &&
                            ` | Published ${formatDate(vacancy.published_at)}`}
                    </p>

                    <div className="mt-4">
                        <h2 className="text-base font-bold text-gray-900">
                            Description
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-gray-800">
                            {vacancy.description}
                        </p>
                    </div>
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Criteria Section */}
                <div className="space-y-4">
                    <div>
                        <h2 className="text-base font-bold text-gray-900">
                            Required Skills ({requiredCriteria.length})
                        </h2>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-800">
                            {requiredCriteria.map((criterion, i) => (
                                <li key={i}>{criterion.text}</li>
                            ))}
                        </ul>
                    </div>

                    {preferredCriteria.length > 0 && (
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Preferred Skills ({preferredCriteria.length})
                            </h2>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-800">
                                {preferredCriteria.map((criterion, i) => (
                                    <li key={i}>{criterion.text}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Next Steps */}
                <div className="space-y-3 text-sm">
                    <h2 className="text-base font-bold text-gray-900">
                        Next Steps
                    </h2>

                    {isGuest ? (
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/login"
                                className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                            >
                                Log in as Candidate
                            </Link>
                            <Link
                                href="/register?type=candidate"
                                className="border border-gray-400 bg-white px-3.5 py-1.5 text-sm text-gray-900 hover:bg-gray-100"
                            >
                                Register as Candidate
                            </Link>
                            <Link
                                href="/preparation"
                                className="self-center font-medium text-gray-900 underline"
                            >
                                Practice Questions &rarr;
                            </Link>
                        </div>
                    ) : isEmployer ? (
                        <p className="text-gray-700">
                            Signed in as an <strong>Employer</strong>.
                        </p>
                    ) : (
                        <div className="flex flex-wrap items-center gap-4">
                            <Link
                                href="/cv-upload"
                                className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700"
                            >
                                Upload / Check My CV
                            </Link>
                            <Link
                                href="/preparation"
                                className="font-medium text-gray-900 underline hover:text-gray-700"
                            >
                                Practice {vacancy.job_family ?? 'Role'}{' '}
                                Questions &rarr;
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

JobShow.layout = {
    breadcrumbs: [
        { title: 'Browse Jobs', href: '/jobs' },
        { title: 'Vacancy Details', href: '#' },
    ],
};
