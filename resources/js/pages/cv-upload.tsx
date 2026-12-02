import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Clock,
    FileText,
    Lock,
    ShieldCheck,
    Trash2,
    UploadCloud,
} from 'lucide-react';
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

    return (
        <>
            <Head title="My CV & Extraction" />

            <div className="mx-auto max-w-5xl space-y-6">
                {/* Page Header */}
                <div className="border-b border-gray-200 pb-4">
                    <h1 className="text-2xl font-bold text-gray-900">
                        My CV &amp; Text Extraction
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Upload your PDF or DOCX CV. It is scanned for malware,
                        checked for hidden text, and parsed into structured
                        fields and page passages.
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
                                            cvFile.status === 'ready' ||
                                            cvFile.status === 'clean'
                                                ? 'bg-green-100 text-green-800'
                                                : cvFile.status ===
                                                    'needs_clarification'
                                                  ? 'bg-yellow-100 text-yellow-800'
                                                  : PROCESSING_STATES.includes(
                                                          cvFile.status,
                                                      )
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-red-100 text-red-800'
                                        }`}
                                    >
                                        {cvFile.status.replace('_', ' ')}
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

                                {/* Progress / Outcome Messages */}
                                {PROCESSING_STATES.includes(cvFile.status) && (
                                    <p className="text-sm text-gray-600">
                                        {cvFile.status === 'extracting' ||
                                        cvFile.status === 'clean'
                                            ? 'Virus scan passed. Extracting text and checking OCR coverage...'
                                            : 'Scanning file with ClamAV... Please make sure queue worker is running.'}
                                    </p>
                                )}

                                {cvFile.status === 'ready' && (
                                    <p className="text-sm font-medium text-green-700">
                                        Extraction complete!{' '}
                                        {cvFile.pages_processed ?? 1} of{' '}
                                        {cvFile.pages_total ?? 1} page(s)
                                        processed cleanly.
                                    </p>
                                )}

                                {cvFile.status === 'needs_clarification' && (
                                    <div className="flex items-start gap-2 rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
                                        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                                        <div>
                                            <p className="font-semibold">
                                                Needs Clarification (Hidden Text
                                                Check)
                                            </p>
                                            <p className="mt-0.5 text-xs">
                                                {cvFile.failure_reason}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {(cvFile.status === 'infected' ||
                                    cvFile.status === 'scan_unavailable' ||
                                    cvFile.status === 'failed_unreadable') && (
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
                                    Scanned with ClamAV and compared against OCR
                                    to catch hidden text.
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Clock className="mt-0.5 size-4 shrink-0 text-blue-600" />
                                <span>
                                    Automatically deleted after 24 hours, or you
                                    can delete it sooner.
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Extracted Structured Fields (shown when extraction succeeds) */}
                {cvFile && fields && (
                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                            <h2 className="text-lg font-bold text-gray-900">
                                Extracted CV Details
                            </h2>
                            <span className="text-xs text-gray-500">
                                Pages: {cvFile.pages_processed ?? 0}/
                                {cvFile.pages_total ?? 0} &bull; OCR Mismatch:{' '}
                                {Math.round((cvFile.mismatch_ratio ?? 0) * 100)}
                                %
                            </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">
                                    Name
                                </p>
                                <p className="mt-1 text-sm font-medium text-gray-900">
                                    {fields.name || 'Not found'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">
                                    Email
                                </p>
                                <p className="mt-1 text-sm font-medium text-gray-900">
                                    {fields.email || 'Not found'}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase">
                                Extracted Skills
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {fields.skills && fields.skills.length > 0 ? (
                                    fields.skills.map((skill, idx) => (
                                        <span
                                            key={idx}
                                            className="rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800"
                                        >
                                            {skill}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs text-gray-500">
                                        No skills section found.
                                    </span>
                                )}
                            </div>
                        </div>

                        {fields.experience && fields.experience.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">
                                    Experience
                                </p>
                                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                                    {fields.experience.map((line, idx) => (
                                        <li key={idx}>{line}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {fields.education && fields.education.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">
                                    Education
                                </p>
                                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                                    {fields.education.map((line, idx) => (
                                        <li key={idx}>{line}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {fields.projects && fields.projects.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">
                                    Projects
                                </p>
                                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                                    {fields.projects.map((line, idx) => (
                                        <li key={idx}>{line}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* Source-Linked Passages (p1-1, p1-2...) */}
                {cvFile && passages.length > 0 && (
                    <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                        <h2 className="border-b border-gray-100 pb-3 text-lg font-bold text-gray-900">
                            Extracted Passages ({passages.length})
                        </h2>
                        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {passages.map((p) => (
                                <div
                                    key={p.id}
                                    className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-2.5 text-sm"
                                >
                                    <span className="shrink-0 rounded bg-gray-200 px-2 py-0.5 font-mono text-xs font-semibold text-gray-800">
                                        {p.id} ({p.source})
                                    </span>
                                    <span className="text-gray-800">
                                        {p.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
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
