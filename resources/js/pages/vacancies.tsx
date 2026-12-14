import { Head, Link, router } from '@inertiajs/react';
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

        if (!jobTitle.trim()) {
            setErrorMessage('Please enter a job title.');
            return;
        }
        if (!jobDescription.trim()) {
            setErrorMessage('Please enter a job description.');
            return;
        }
        if (!jobFamilyId) {
            setErrorMessage('Please select a role family.');
            return;
        }
        if (criteriaList.some((c) => !c.text.trim())) {
            setErrorMessage(
                'Please fill in every skill requirement row or remove empty ones.',
            );
            return;
        }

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

            <div>
                {/* Page Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {organization.name} &mdash; Vacancies
                        </h1>
                        <p className="text-sm text-gray-600">
                            Manage existing vacancies or create a new draft.
                        </p>
                    </div>

                    <Link
                        href="/workspace"
                        className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                    >
                        &larr; Back to Workspace
                    </Link>
                </div>

                <hr className="my-5 border-gray-300" />

                {/* Error Message Box */}
                {errorMessage && (
                    <div
                        role="alert"
                        className="mb-4 border border-red-300 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {errorMessage}
                    </div>
                )}

                {/* Section 1: Company Vacancies Table */}
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Company Vacancies
                    </h2>

                    {vacancies.length === 0 ? (
                        <p className="mt-2 text-sm text-gray-600">
                            No vacancies created yet.
                        </p>
                    ) : (
                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full border-collapse border border-gray-300 text-left text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Title
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Status
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vacancies.map((vacancy) => (
                                        <tr key={vacancy.id}>
                                            <td className="border border-gray-300 px-3 py-2 font-medium text-gray-900">
                                                {vacancy.title ||
                                                    'Untitled Vacancy'}
                                            </td>
                                            <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                {vacancy.status}
                                            </td>
                                            <td className="border border-gray-300 px-3 py-2">
                                                {vacancy.status === 'draft' && (
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() =>
                                                            handlePublish(
                                                                vacancy.id,
                                                            )
                                                        }
                                                        className="bg-gray-800 px-3 py-1 text-xs text-white hover:bg-gray-700 disabled:opacity-50"
                                                    >
                                                        Publish
                                                    </button>
                                                )}

                                                {vacancy.status === 'open' && (
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() =>
                                                            handleClose(
                                                                vacancy.id,
                                                            )
                                                        }
                                                        className="border border-gray-400 bg-white px-3 py-1 text-xs text-gray-900 hover:bg-gray-100 disabled:opacity-50"
                                                    >
                                                        Close
                                                    </button>
                                                )}

                                                {vacancy.status ===
                                                    'closed' && (
                                                    <span className="text-xs text-gray-500">
                                                        Closed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Section 2: Create New Vacancy Form */}
                <form
                    noValidate
                    onSubmit={handleCreateVacancy}
                    className="max-w-xl space-y-4"
                >
                    <div>
                        <h2 className="text-base font-bold text-gray-900">
                            Create New Vacancy
                        </h2>
                        <p className="text-xs text-gray-600">
                            Saved as a draft before publishing.
                        </p>
                    </div>

                    {/* Job Title */}
                    <div>
                        <label
                            htmlFor="job-title"
                            className="block text-sm font-medium text-gray-800"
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
                            className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                        />
                    </div>

                    {/* Job Description */}
                    <div>
                        <label
                            htmlFor="job-description"
                            className="block text-sm font-medium text-gray-800"
                        >
                            Description
                        </label>
                        <textarea
                            id="job-description"
                            rows={4}
                            required
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Describe the role responsibilities..."
                            className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                        />
                    </div>

                    {/* Role Family Select */}
                    <div>
                        <label
                            htmlFor="job-family"
                            className="block text-sm font-medium text-gray-800"
                        >
                            Role Family
                        </label>
                        <select
                            id="job-family"
                            value={jobFamilyId}
                            onChange={(e) => setJobFamilyId(e.target.value)}
                            className="mt-1 block w-full border border-gray-400 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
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
                        <label className="block text-sm font-medium text-gray-800">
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
                                    className="block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                                />

                                <select
                                    value={item.type}
                                    onChange={(e) =>
                                        updateCriterion(index, {
                                            type: e.target
                                                .value as Criterion['type'],
                                        })
                                    }
                                    className="w-32 shrink-0 border border-gray-400 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                                >
                                    <option value="required">Required</option>
                                    <option value="preferred">Preferred</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={() => removeCriterionRow(index)}
                                    disabled={criteriaList.length === 1}
                                    aria-label="Remove requirement"
                                    className="border border-gray-400 bg-white px-2.5 py-1.5 text-xs text-gray-800 hover:bg-gray-100 disabled:opacity-40"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={addCriterionRow}
                            className="border border-gray-400 bg-white px-3 py-1 text-xs text-gray-900 hover:bg-gray-100"
                        >
                            + Add Requirement
                        </button>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                        >
                            {isSaving ? 'Saving...' : 'Save as Draft'}
                        </button>
                    </div>
                </form>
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
