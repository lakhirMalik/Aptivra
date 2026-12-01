import { Head } from '@inertiajs/react';
import {
    Clock,
    FileText,
    Lock,
    ShieldCheck,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type CvFile = {
    id: number;
    original_name: string;
    status: string;
    failure_reason: string | null;
    expires_at: string;
};

// Read Laravel's XSRF-TOKEN cookie so fetch() POST/DELETE requests pass CSRF protection
function getCsrfToken(): string {
    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));

    return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

// Format date string for easy reading
function formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    });
}

// CV Upload Page (Candidates Only)
// Allows candidates to upload a PDF/DOCX CV, watch the background safety scan, and delete it anytime.
export default function CvUpload({ current }: { current: CvFile | null }) {
    const [cvFile, setCvFile] = useState<CvFile | null>(current);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // While the CV is still being scanned in the background, check status every 2 seconds
    useEffect(() => {
        if (
            !cvFile ||
            (cvFile.status !== 'quarantined' && cvFile.status !== 'scanning')
        ) {
            return;
        }

        const timer = setInterval(async () => {
            try {
                const res = await fetch(`/cv-documents/${cvFile.id}`, {
                    headers: { Accept: 'application/json' },
                });

                if (!res.ok) {
                    setErrorMessage('This CV is no longer available.');
                    setCvFile(null);
                    return;
                }

                const updated: CvFile = await res.json();
                setCvFile(updated);
            } catch {
                setErrorMessage('Could not check CV scan status.');
            }
        }, 2000);

        return () => clearInterval(timer);
    }, [cvFile]);

    // Upload the selected PDF or DOCX file to Laravel (/cv-documents)
    async function handleUpload(e: FormEvent) {
        e.preventDefault();
        if (!selectedFile) {
            setErrorMessage('Please choose a PDF or DOCX file first.');
            return;
        }

        // Check file extension on the frontend before uploading
        const ext = selectedFile.name.split('.').pop()?.toLowerCase();
        if (ext !== 'pdf' && ext !== 'docx') {
            setErrorMessage('Only PDF and DOCX files are allowed.');
            return;
        }

        // Check max size (5 MB)
        if (selectedFile.size > 5 * 1024 * 1024) {
            setErrorMessage('File size must be 5 MB or smaller.');
            return;
        }

        setErrorMessage('');
        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const res = await fetch('/cv-documents', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: formData,
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                const msg =
                    data.errors?.file?.[0] ||
                    data.message ||
                    'Could not upload CV.';
                setErrorMessage(msg);
                return;
            }

            setCvFile(data as CvFile);
            setSelectedFile(null);
        } catch {
            setErrorMessage('Network error while uploading file.');
        } finally {
            setIsUploading(false);
        }
    }

    // Delete the uploaded CV immediately from disk and database
    async function handleDelete() {
        if (!cvFile) return;

        setIsDeleting(true);
        setErrorMessage('');

        try {
            const res = await fetch(`/cv-documents/${cvFile.id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
            });

            if (!res.ok && res.status !== 404) {
                setErrorMessage('Could not delete CV.');
                return;
            }

            setCvFile(null);
        } catch {
            setErrorMessage('Network error while deleting CV.');
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <>
            <Head title="My CV & Safety Scan" />

            <div className="mx-auto max-w-5xl space-y-6">
                {/* Page Header */}
                <div className="border-b border-gray-200 pb-4">
                    <h1 className="text-2xl font-bold text-gray-900">
                        My CV &amp; Safety Scan
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Upload your PDF or DOCX CV for a private safety check.
                        Files expire automatically after 24 hours.
                    </p>
                </div>

                {/* Error Alert Box */}
                {errorMessage && (
                    <div
                        role="alert"
                        className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {errorMessage}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left Column: Upload Form or Current CV Status */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs lg:col-span-2">
                        {!cvFile ? (
                            <form onSubmit={handleUpload} className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                                    <UploadCloud className="size-5 text-blue-600" />
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Upload Your CV
                                    </h2>
                                </div>

                                <p className="text-sm text-gray-600">
                                    Accepted formats: <strong>PDF</strong> or{' '}
                                    <strong>DOCX</strong> (max 5 MB, no macros).
                                </p>

                                <div>
                                    <label
                                        htmlFor="cv-file"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Choose CV File
                                    </label>
                                    <input
                                        id="cv-file"
                                        type="file"
                                        accept=".pdf,.docx"
                                        onChange={(e) => {
                                            setSelectedFile(
                                                e.target.files?.[0] ?? null,
                                            );
                                            setErrorMessage('');
                                        }}
                                        className="mt-2 block w-full rounded-md border border-gray-300 bg-gray-50 p-2 text-sm text-gray-700"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isUploading || !selectedFile}
                                    className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <UploadCloud className="size-4" />
                                    {isUploading ? 'Uploading...' : 'Upload CV'}
                                </button>
                            </form>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Uploaded CV
                                    </h2>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                                            cvFile.status === 'clean'
                                                ? 'bg-green-100 text-green-800'
                                                : cvFile.status ===
                                                        'infected' ||
                                                    cvFile.status ===
                                                        'scan_unavailable'
                                                  ? 'bg-red-100 text-red-800'
                                                  : 'bg-yellow-100 text-yellow-800'
                                        }`}
                                    >
                                        {cvFile.status}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-3 rounded-md border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <FileText className="size-5 shrink-0 text-blue-600" />
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-gray-900">
                                                {cvFile.original_name}
                                            </p>
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                                                <Clock className="size-3.5" />
                                                Auto-deletes on{' '}
                                                {formatDateTime(
                                                    cvFile.expires_at,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        disabled={isDeleting}
                                        className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                    >
                                        <Trash2 className="size-3.5" />
                                        {isDeleting
                                            ? 'Deleting...'
                                            : 'Delete Now'}
                                    </button>
                                </div>

                                {/* Scan Progress / Result Message */}
                                {(cvFile.status === 'quarantined' ||
                                    cvFile.status === 'scanning') && (
                                    <p className="text-sm text-gray-600">
                                        Scanning your file for safety... Please
                                        wait (make sure queue worker is
                                        running).
                                    </p>
                                )}

                                {cvFile.status === 'clean' && (
                                    <p className="text-sm font-medium text-green-700">
                                        Your file passed the safety scan and is
                                        ready.
                                    </p>
                                )}

                                {(cvFile.status === 'infected' ||
                                    cvFile.status === 'scan_unavailable') && (
                                    <div className="space-y-3 rounded-md border border-red-200 bg-red-50 p-3">
                                        <p className="text-sm text-red-700">
                                            {cvFile.failure_reason}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleDelete}
                                            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            Upload a Different File
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Privacy Rules Summary */}
                    <div className="h-fit rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                        <h2 className="border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
                            Privacy &amp; Safety Rules
                        </h2>
                        <ul className="mt-4 space-y-3 text-sm text-gray-700">
                            <li className="flex items-start gap-2.5">
                                <Lock className="mt-0.5 size-4 shrink-0 text-blue-600" />
                                <span>
                                    Private to you. Employers cannot see your
                                    file.
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-600" />
                                <span>
                                    Checked for PDF/DOCX headers, macros, and
                                    ClamAV malware scan.
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Clock className="mt-0.5 size-4 shrink-0 text-blue-600" />
                                <span>
                                    Automatically deleted after 24 hours, or you
                                    can delete it earlier.
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}

CvUpload.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My CV & Safety Scan', href: '/cv-upload' },
    ],
};
