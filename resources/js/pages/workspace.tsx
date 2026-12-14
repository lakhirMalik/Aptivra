import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

// Types for Employer Workspace data
interface OrganizationItem {
    id: number;
    name: string;
    status: string;
    created_at: string;
    vacancies_count: number;
}

interface PendingItem {
    id: number;
    name: string;
    created_at: string;
}

interface Props {
    organizations: OrganizationItem[];
    pending: PendingItem[];
    isAdmin: boolean;
}

// Formats date string
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

// Main Employer Workspace Page
// Allows employers to create their company profile, view approval status,
// and navigate to manage vacancies.
export default function Workspace({ organizations, pending, isAdmin }: Props) {
    // State for creating a new company
    const [companyName, setCompanyName] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');

    // Handle submitting a new company/organization
    function handleCreateCompany(e: FormEvent) {
        e.preventDefault();

        const trimmed = companyName.trim();
        if (!trimmed) {
            setErrorMessage('Please enter a company name.');
            return;
        }
        if (trimmed.length < 2) {
            setErrorMessage('Company name must be at least 2 characters.');
            return;
        }

        setIsSubmitting(true);
        setErrorMessage('');

        router.post(
            '/organizations',
            { name: trimmed },
            {
                onSuccess: () => {
                    setCompanyName('');
                    setIsSubmitting(false);
                },
                onError: (errors) => {
                    setErrorMessage(
                        errors.name || 'Failed to create organization.',
                    );
                    setIsSubmitting(false);
                },
            },
        );
    }

    // Handle approving a company (admin only)
    function handleApprove(orgId: number) {
        router.post(`/organizations/${orgId}/approve`);
    }

    return (
        <>
            <Head title="Employer Workspace - Aptivra" />

            <div>
                {/* Header */}
                <h1 className="text-xl font-bold text-gray-900">
                    Employer Workspace
                </h1>
                <p className="mt-1 text-sm text-gray-600">
                    Create your company profile and manage job vacancies.
                </p>

                <hr className="my-6 border-gray-300" />

                {/* Section 1: My Organizations Table */}
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        My Companies
                    </h2>

                    {organizations.length > 0 ? (
                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full border-collapse border border-gray-300 text-left text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Company
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Status
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Vacancies
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Created
                                        </th>
                                        <th className="border border-gray-300 px-3 py-2">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {organizations.map((org) => {
                                        const isApproved =
                                            org.status === 'approved';
                                        return (
                                            <tr key={org.id}>
                                                <td className="border border-gray-300 px-3 py-2 font-medium text-gray-900">
                                                    {org.name}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2 text-gray-800">
                                                    {org.status}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                    {org.vacancies_count}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                    {formatDate(org.created_at)}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2">
                                                    {isApproved ? (
                                                        <Link
                                                            href={`/organizations/${org.id}/vacancies`}
                                                            className="font-medium text-gray-900 underline"
                                                        >
                                                            Manage Vacancies
                                                        </Link>
                                                    ) : (
                                                        <span className="text-xs text-gray-600">
                                                            Awaiting Admin
                                                            Approval
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="mt-2 text-sm text-gray-600">
                            You have not registered any companies yet.
                        </p>
                    )}
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Section 2: Register New Company Form */}
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        Register a New Company
                    </h2>

                    <form
                        noValidate
                        onSubmit={handleCreateCompany}
                        className="mt-3 max-w-md space-y-3"
                    >
                        {errorMessage && (
                            <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-700">
                                {errorMessage}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="company-name"
                                className="block text-sm font-medium text-gray-800"
                            >
                                Company / Organization Name
                            </label>
                            <input
                                id="company-name"
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g. TechSoft Karachi"
                                required
                                className="mt-1 block w-full border border-gray-400 px-2.5 py-1.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-hidden"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Creating...'
                                : 'Create Company Workspace'}
                        </button>
                    </form>
                </div>

                {/* Section 3: Admin Approval Table */}
                {isAdmin && pending.length > 0 && (
                    <>
                        <hr className="my-6 border-gray-300" />

                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Admin: Pending Company Approvals
                            </h2>

                            <div className="mt-3 overflow-x-auto">
                                <table className="w-full border-collapse border border-gray-300 text-left text-sm">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="border border-gray-300 px-3 py-2">
                                                Company
                                            </th>
                                            <th className="border border-gray-300 px-3 py-2">
                                                Submitted
                                            </th>
                                            <th className="border border-gray-300 px-3 py-2">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pending.map((p) => (
                                            <tr key={p.id}>
                                                <td className="border border-gray-300 px-3 py-2 font-medium text-gray-900">
                                                    {p.name}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2 text-gray-700">
                                                    {formatDate(p.created_at)}
                                                </td>
                                                <td className="border border-gray-300 px-3 py-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleApprove(p.id)
                                                        }
                                                        className="bg-gray-800 px-3 py-1 text-xs text-white hover:bg-gray-700"
                                                    >
                                                        Approve
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

Workspace.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Employer Workspace', href: '/workspace' },
    ],
};
