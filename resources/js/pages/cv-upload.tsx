import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type CvPassage = {
    id: string;
    page: number;
    source: string;
    text: string;
};

type CvFields = {
    name?: string;
    email?: string;
    skills?: string[];
    experience?: string[];
    education?: string[];
    projects?: string[];
};

type CvFile = {
    id: number;
    original_name: string;
    status: string;
    failure_reason: string | null;
    expires_at: string;
    pages_total?: number | null;
    pages_processed?: number | null;
    mismatch_ratio?: number | null;
    extracted_fields?: CvFields | null;
    passages?: CvPassage[] | null;
    flags?: string[];
};

// States where background ClamAV scanning or Python extraction is still running
const PROCESSING_STATES = ['quarantined', 'scanning', 'clean', 'extracting'];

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

// CV Upload & Extraction Page (Candidates Only)
// Handles file upload, background ClamAV scan, Python text/OCR extraction, and passage viewing.
export default function CvUpload({ current }: { current: CvFile | null }) {
    const [cvFile, setCvFile] = useState<CvFile | null>(current);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Poll every 2 seconds while background scanning or extraction is running
    useEffect(() => {
        if (!cvFile || !PROCESSING_STATES.includes(cvFile.status)) {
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
                setErrorMessage('Could not check CV status.');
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

        const ext = selectedFile.name.split('.').pop()?.toLowerCase();
        if (ext !== 'pdf' && ext !== 'docx') {
            setErrorMessage('Only PDF and DOCX files are allowed.');
            return;
        }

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

    const fields = cvFile?.extracted_fields ?? null;
    const passages = cvFile?.passages ?? [];

    const isErrorStatus =
        cvFile?.status === 'infected' ||
        cvFile?.status === 'scan_unavailable' ||
        cvFile?.status === 'failed_unreadable';

    return (
        <>
            <Head title="My CV & Extraction" />

            <div>
                {/* Page Header */}
                <h1 className="text-xl font-bold text-gray-900">
                    My CV &amp; Text Extraction
                </h1>
                <p className="mt-1 text-sm text-gray-600">
                    Uploaded CVs are private, scanned with ClamAV, checked for
                    hidden text, and auto-deleted after 24 hours.
                </p>

                <hr className="my-5 border-gray-300" />

                {/* Error Alert */}
                {errorMessage && (
                    <div
                        role="alert"
                        className="mb-4 border border-red-300 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {errorMessage}
                    </div>
                )}

                {/* Upload Form or Current CV Status */}
                {!cvFile ? (
                    <form
                        noValidate
                        onSubmit={handleUpload}
                        className="max-w-lg space-y-4"
                    >
                        <h2 className="text-base font-bold text-gray-900">
                            Upload Your CV
                        </h2>
                        <p className="text-sm text-gray-600">
                            Accepted formats: PDF or DOCX (max 5 MB, no macros).
                        </p>

                        <div>
                            <label
                                htmlFor="cv-file"
                                className="block text-sm font-medium text-gray-800"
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
                                className="mt-1 block w-full border border-gray-400 p-2 text-sm text-gray-900"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isUploading}
                            className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                        >
                            {isUploading ? 'Uploading...' : 'Upload CV'}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-3 text-sm">
                        <h2 className="text-base font-bold text-gray-900">
                            Uploaded CV
                        </h2>

                        <p>
                            <strong>File:</strong> {cvFile.original_name}{' '}
                            &nbsp;|&nbsp; <strong>Status:</strong>{' '}
                            <span
                                className={
                                    isErrorStatus
                                        ? 'font-semibold text-red-700'
                                        : 'font-semibold text-gray-900'
                                }
                            >
                                {cvFile.status.replace('_', ' ')}
                            </span>{' '}
                            &nbsp;|&nbsp; <strong>Auto-deletes:</strong>{' '}
                            {formatDateTime(cvFile.expires_at)}
                        </p>

                        {PROCESSING_STATES.includes(cvFile.status) && (
                            <p className="text-gray-700">
                                {cvFile.status === 'extracting' ||
                                cvFile.status === 'clean'
                                    ? 'Virus scan passed. Extracting text and checking OCR coverage...'
                                    : 'Scanning file... Please wait.'}
                            </p>
                        )}

                        {cvFile.status === 'ready' && (
                            <p className="text-gray-800">
                                Extraction complete:{' '}
                                {cvFile.pages_processed ?? 1} of{' '}
                                {cvFile.pages_total ?? 1} page(s) processed.
                            </p>
                        )}

                        {cvFile.status === 'needs_clarification' && (
                            <div className="border border-gray-400 bg-gray-100 p-3">
                                <p className="font-semibold text-gray-900">
                                    Needs Clarification (Hidden Text Check)
                                </p>
                                <p className="mt-1 text-gray-700">
                                    {cvFile.failure_reason}
                                </p>
                            </div>
                        )}

                        {isErrorStatus && cvFile.failure_reason && (
                            <p className="text-red-700">
                                {cvFile.failure_reason}
                            </p>
                        )}

                        <div>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="border border-red-400 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete Now'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Extracted Structured Fields */}
                {cvFile && fields && !Array.isArray(fields) && (
                    <>
                        <hr className="my-6 border-gray-300" />

                        <div className="space-y-4 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-base font-bold text-gray-900">
                                    Extracted CV Details
                                </h2>
                                <span className="text-xs text-gray-600">
                                    Pages: {cvFile.pages_processed ?? 0}/
                                    {cvFile.pages_total ?? 0} | OCR Mismatch:{' '}
                                    {Math.round(
                                        (cvFile.mismatch_ratio ?? 0) * 100,
                                    )}
                                    %
                                </span>
                            </div>

                            <p>
                                <strong>Name:</strong>{' '}
                                {fields.name || 'Not found'} &nbsp;|&nbsp;{' '}
                                <strong>Email:</strong>{' '}
                                {fields.email || 'Not found'}
                            </p>

                            <div>
                                <p className="font-semibold text-gray-900">
                                    Skills
                                </p>
                                <p className="mt-1 text-gray-700">
                                    {fields.skills && fields.skills.length > 0
                                        ? fields.skills.join(', ')
                                        : 'No skills section found.'}
                                </p>
                            </div>

                            {fields.experience &&
                                fields.experience.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            Experience
                                        </p>
                                        <ul className="mt-1 list-disc space-y-1 pl-5 text-gray-700">
                                            {fields.experience.map(
                                                (line, idx) => (
                                                    <li key={idx}>{line}</li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {fields.education &&
                                fields.education.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            Education
                                        </p>
                                        <ul className="mt-1 list-disc space-y-1 pl-5 text-gray-700">
                                            {fields.education.map(
                                                (line, idx) => (
                                                    <li key={idx}>{line}</li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {fields.projects && fields.projects.length > 0 && (
                                <div>
                                    <p className="font-semibold text-gray-900">
                                        Projects
                                    </p>
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-gray-700">
                                        {fields.projects.map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Source-Linked Passages Table */}
                {cvFile && passages.length > 0 && (
                    <>
                        <hr className="my-6 border-gray-300" />

                        <div className="space-y-3">
                            <h2 className="text-base font-bold text-gray-900">
                                Extracted Passages ({passages.length})
                            </h2>
                            <div className="max-h-80 overflow-y-auto border border-gray-300">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="border-r border-b border-gray-300 px-3 py-2">
                                                ID
                                            </th>
                                            <th className="border-r border-b border-gray-300 px-3 py-2">
                                                Source
                                            </th>
                                            <th className="border-b border-gray-300 px-3 py-2">
                                                Extracted Text
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {passages.map((p) => (
                                            <tr key={p.id}>
                                                <td className="border-r border-b border-gray-300 px-3 py-1.5 font-mono text-xs whitespace-nowrap text-gray-800">
                                                    {p.id}
                                                </td>
                                                <td className="border-r border-b border-gray-300 px-3 py-1.5 text-xs text-gray-700">
                                                    {p.source}
                                                </td>
                                                <td className="border-b border-gray-300 px-3 py-1.5 text-gray-800">
                                                    {p.text}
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

CvUpload.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My CV & Safety Scan', href: '/cv-upload' },
    ],
};
