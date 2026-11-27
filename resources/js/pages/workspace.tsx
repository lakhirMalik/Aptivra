import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Building2,
    CheckCircle,
    Clock,
    Plus,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';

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
        if (!companyName.trim()) return;

        setIsSubmitting(true);
        setErrorMessage('');

        router.post(
            '/organizations',
            { name: companyName },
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
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Employer Workspace', href: '/workspace' },
            ]}
        >
            <Head title="Employer Workspace - Aptivra" />

            <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
                {/* Header */}
                <div className="border-b border-gray-200 pb-4">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Employer Workspace
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Manage your company organizations, publish vacancies,
                        and review applicants.
                    </p>
                </div>

                {/* Section 1: My Organizations List */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <Building2 className="size-5 text-blue-600" />
                        <h2 className="text-lg font-bold text-gray-900">
                            My Companies
                        </h2>
                    </div>

                    {organizations.length > 0 ? (
                        <div className="mt-4 divide-y divide-gray-100">
                            {organizations.map((org) => {
                                const isApproved = org.status === 'approved';
                                return (
                                    <div
                                        key={org.id}
                                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-base font-semibold text-gray-900">
                                                    {org.name}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        isApproved
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                    }`}
                                                >
                                                    {org.status.toUpperCase()}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Created on{' '}
                                                {formatDate(org.created_at)}{' '}
                                                &bull; {org.vacancies_count}{' '}
                                                Vacancies
                                            </p>
                                        </div>

                                        <div>
                                            {isApproved ? (
                                                <Link
                                                    href={`/organizations/${org.id}/vacancies`}
                                                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
                                                >
                                                    <Briefcase className="size-3.5" />{' '}
                                                    Manage Vacancies
                                                    <ArrowRight className="size-3.5" />
                                                </Link>
                                            ) : (
                                                <span className="flex items-center gap-1 text-xs text-yellow-700">
                                                    <Clock className="size-3.5" />{' '}
                                                    Awaiting Admin Approval
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-4 rounded-md border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                            You have not registered any companies yet. Use the
                            form below to register your company.
                        </div>
                    )}
                </div>

                {/* Section 2: Register New Company Form */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <Plus className="size-5 text-blue-600" />
                        <h2 className="text-lg font-bold text-gray-900">
                            Register a New Company
                        </h2>
                    </div>

                    <form
                        onSubmit={handleCreateCompany}
                        className="mt-4 max-w-md space-y-4"
                    >
                        {errorMessage && (
                            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                {errorMessage}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="company-name"
                                className="block text-xs font-semibold text-gray-700"
                            >
                                Company / Organization Name
                            </label>
                            <input
                                id="company-name"
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g. Acme Software Labs"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || !companyName.trim()}
                            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Creating...'
                                : 'Create Company Workspace'}
                        </button>
                    </form>
                </div>

                {/* Section 3: Admin Approval Panel (Visible only to Admin users) */}
                {isAdmin && pending.length > 0 && (
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50/50 p-6 shadow-xs">
                        <div className="flex items-center gap-2 border-b border-yellow-200 pb-3">
                            <ShieldAlert className="size-5 text-yellow-700" />
                            <h2 className="text-lg font-bold text-yellow-900">
                                Admin Panel: Pending Approvals
                            </h2>
                        </div>

                        <div className="mt-4 divide-y divide-yellow-200">
                            {pending.map((p) => (
                                <div
                                    key={p.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {p.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Submitted on{' '}
                                            {formatDate(p.created_at)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleApprove(p.id)}
                                        className="inline-flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-green-700"
                                    >
                                        <CheckCircle className="size-3.5" />{' '}
                                        Approve Company
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
