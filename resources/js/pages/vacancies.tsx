import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Briefcase, Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Criterion = {
    text: string;
    type: 'required' | 'preferred';
};

type VacancyItem = {
    id: number;
    status: string;
    title: string | null;
};

type Props = {
    organization: {
        id: number;
        name: string;
        status?: string;
    };
    jobFamilies: {
        id: number;
        name: string;
    }[];
    vacancies: VacancyItem[];
};

// Read Laravel's XSRF-TOKEN cookie so fetch() requests pass CSRF validation
function getCsrfToken(): string {
    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));

    return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

// Employer Vacancies Management Page
// Allows organization owners/recruiters to create draft vacancies with required/preferred skills,
// publish them to the public job board, or close active vacancies.
export default function Vacancies({
    organization,
    jobFamilies,
    vacancies,
}: Props) {
    const [jobTitle, setJobTitle] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [jobFamilyId, setJobFamilyId] = useState(
        String(jobFamilies[0]?.id ?? ''),
    );
    const [criteriaList, setCriteriaList] = useState<Criterion[]>([
        { text: '', type: 'required' },
    ]);
    const [errorMessage, setErrorMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Update text or type ('required' / 'preferred') for one skill row
    function updateCriterion(index: number, changes: Partial<Criterion>) {
        setCriteriaList(
            criteriaList.map((item, i) =>
                i === index ? { ...item, ...changes } : item,
            ),
        );
    }

    // Add a new blank skill requirement row
    function addCriterionRow() {
        setCriteriaList([...criteriaList, { text: '', type: 'required' }]);
    }

    // Remove a skill requirement row (keep at least 1 row)
    function removeCriterionRow(index: number) {
        if (criteriaList.length <= 1) return;
        setCriteriaList(criteriaList.filter((_, i) => i !== index));
    }

    // Helper function to send POST requests and reload Inertia props on success
    async function sendRequest(url: string, body?: unknown) {
        setErrorMessage('');
        setIsSaving(true);

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: body === undefined ? undefined : JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setErrorMessage(
                    data.message || 'Request failed. Please check your inputs.',
                );
                return false;
            }

            // Reload the page data from Laravel so the vacancy list updates
            router.reload();
            return true;
        } catch {
            setErrorMessage('Network error. Please try again.');
            return false;
        } finally {
            setIsSaving(false);
        }
    }

    // Submit the New Vacancy form to save as draft
    async function handleCreateVacancy(e: FormEvent) {
        e.preventDefault();

        const ok = await sendRequest(
            `/organizations/${organization.id}/vacancies`,
            {
                job_family_id: Number(jobFamilyId),
                title: jobTitle,
                description: jobDescription,
                criteria: criteriaList,
            },
        );

        if (ok) {
            setJobTitle('');
            setJobDescription('');
            setCriteriaList([{ text: '', type: 'required' }]);
        }
    }

    // Publish a draft vacancy so candidates can see it on /jobs
    function handlePublish(vacancyId: number) {
        void sendRequest(`/vacancies/${vacancyId}/publish`);
    }

    // Close an open vacancy
    function handleClose(vacancyId: number) {
        void sendRequest(`/vacancies/${vacancyId}/close`);
    }

    return (
        <>
            <Head title={`Vacancies - ${organization.name}`} />

            <div className="mx-auto max-w-5xl space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {organization.name} &mdash; Vacancies
                        </h1>
                        <p className="text-sm text-gray-600">
                            Create draft job vacancies, define required or
                            preferred criteria, and publish when ready.
                        </p>
                    </div>

                    <Link
                        href="/workspace"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
                    >
                        <ArrowLeft className="size-4" /> Back to Workspace
                    </Link>
                </div>

                {/* Error Message Box */}
                {errorMessage && (
                    <div
                        role="alert"
                        className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {errorMessage}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-5">
                    {/* Left Column: Create New Vacancy Form */}
                    <form
                        onSubmit={handleCreateVacancy}
                        className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-xs lg:col-span-3"
                    >
                        <div className="border-b border-gray-100 pb-3">
                            <h2 className="text-lg font-bold text-gray-900">
                                Create New Vacancy
                            </h2>
                            <p className="text-xs text-gray-500">
                                Saved as a draft first so you can review before
                                publishing.
                            </p>
                        </div>

                        {/* Job Title */}
                        <div>
                            <label
                                htmlFor="job-title"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Job Title
                            </label>
                            <input
                                id="job-title"
                                type="text"
                                required
                                value={jobTitle}
                                onChange={(e) => setJobTitle(e.target.value)}
                                placeholder="e.g. Junior Frontend Developer"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                        </div>

                        {/* Job Description */}
                        <div>
                            <label
                                htmlFor="job-description"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Description
                            </label>
                            <textarea
                                id="job-description"
                                rows={4}
                                required
                                value={jobDescription}
                                onChange={(e) =>
                                    setJobDescription(e.target.value)
                                }
                                placeholder="Describe the responsibilities of this role..."
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            />
                        </div>

                        {/* Role Family Select */}
                        <div>
                            <label
                                htmlFor="job-family"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Role Family
                            </label>
                            <select
                                id="job-family"
                                value={jobFamilyId}
                                onChange={(e) => setJobFamilyId(e.target.value)}
                                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                            >
                                {jobFamilies.map((family) => (
                                    <option key={family.id} value={family.id}>
                                        {family.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Skill Requirements List */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Requirements / Criteria
                            </label>

                            {criteriaList.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
                                >
                                    <input
                                        type="text"
                                        required
                                        value={item.text}
                                        onChange={(e) =>
                                            updateCriterion(index, {
                                                text: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. React and TypeScript"
                                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                                    />

                                    <select
                                        value={item.type}
                                        onChange={(e) =>
                                            updateCriterion(index, {
                                                type: e.target
                                                    .value as Criterion['type'],
                                            })
                                        }
                                        className="w-36 shrink-0 rounded-md border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-hidden"
                                    >
                                        <option value="required">
                                            Required
                                        </option>
                                        <option value="preferred">
                                            Preferred
                                        </option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeCriterionRow(index)
                                        }
                                        disabled={criteriaList.length === 1}
                                        aria-label="Remove requirement"
                                        className="rounded-md border border-gray-300 p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                onClick={addCriterionRow}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                <Plus className="size-3.5" /> Add Requirement
                            </button>
                        </div>

                        <div className="border-t border-gray-100 pt-4">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save as Draft'}
                            </button>
                        </div>
                    </form>

                    {/* Right Column: Posted Vacancies List */}
                    <div className="h-fit rounded-lg border border-gray-200 bg-white p-6 shadow-xs lg:col-span-2">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                            <Briefcase className="size-5 text-blue-600" />
                            <h2 className="text-lg font-bold text-gray-900">
                                Company Vacancies
                            </h2>
                        </div>

                        {vacancies.length === 0 ? (
                            <p className="mt-4 text-sm text-gray-500">
                                No vacancies created yet.
                            </p>
                        ) : (
                            <div className="mt-4 divide-y divide-gray-100">
                                {vacancies.map((vacancy) => (
                                    <div
                                        key={vacancy.id}
                                        className="flex items-center justify-between gap-3 py-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-gray-900">
                                                {vacancy.title ||
                                                    'Untitled Vacancy'}
                                            </p>
                                            <span
                                                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                                                    vacancy.status === 'open'
                                                        ? 'bg-green-100 text-green-800'
                                                        : vacancy.status ===
                                                            'closed'
                                                          ? 'bg-gray-200 text-gray-700'
                                                          : 'bg-yellow-100 text-yellow-800'
                                                }`}
                                            >
                                                {vacancy.status}
                                            </span>
                                        </div>

                                        {vacancy.status === 'draft' && (
                                            <button
                                                type="button"
                                                disabled={isSaving}
                                                onClick={() =>
                                                    handlePublish(vacancy.id)
                                                }
                                                className="shrink-0 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                Publish
                                            </button>
                                        )}

                                        {vacancy.status === 'open' && (
                                            <button
                                                type="button"
                                                disabled={isSaving}
                                                onClick={() =>
                                                    handleClose(vacancy.id)
                                                }
                                                className="shrink-0 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                            >
                                                Close
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Vacancies.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Employer Workspace', href: '/workspace' },
        { title: 'Vacancies', href: '#' },
    ],
};
