<?php

namespace App\Jobs;

use App\Models\CvDocument;
use App\Support\Audit;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Throwable;

// ExtractCvDocument runs after a CV passes the ClamAV virus scan.
// It calls our Python script (runner/extract_cv.py) to read text/OCR,
// detect hidden text, and save structured fields and page passages.
class ExtractCvDocument implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public int $documentId) {}

    public function handle(): void
    {
        $document = CvDocument::find($this->documentId);

        if ($document === null) {
            return;
        }

        $filePath = $document->storage_path;

        if (! is_string($filePath) || $filePath === '') {
            return;
        }

        // Stop and delete if the 24-hour expiry time has already passed
        if ($document->isExpired()) {
            $this->discard($document);

            return;
        }

        $document->update(['status' => 'extracting']);

        $disk = Storage::disk('local');
        $fullPath = $disk->path($filePath);

        // Use the project's Python virtual environment if available, otherwise the OS python command
        if (file_exists(base_path('runner/.venv/Scripts/python.exe'))) {
            $pythonBin = base_path('runner/.venv/Scripts/python.exe');
        } elseif (file_exists(base_path('runner/.venv/bin/python'))) {
            $pythonBin = base_path('runner/.venv/bin/python');
        } else {
            $pythonBin = PHP_OS_FAMILY === 'Windows' ? 'python' : 'python3';
        }

        $data = $this->runExtractor($pythonBin, $fullPath);

        // Recheck database record and expiry after Python finishes (prevents saving to deleted/expired CVs)
        $current = CvDocument::find($this->documentId);
        if ($current === null) {
            return;
        }

        if ($current->isExpired()) {
            $this->discard($current);

            return;
        }

        if ($data === null) {
            $current->update([
                'status' => 'failed_unreadable',
                'failure_reason' => 'Could not extract text from this CV. Please upload a clean PDF or DOCX.',
            ]);
            Audit::record('cv.extraction_failed', $current->user_id, $current);

            return;
        }

        $pagesTotal = (int) ($data['pages_total'] ?? 0);
        $pagesProcessed = (int) ($data['pages_processed'] ?? 0);
        $status = (string) ($data['status'] ?? 'failed_unreadable');

        // Never mark a CV as ready if some pages could not be processed
        if ($pagesTotal > 0 && $pagesProcessed < $pagesTotal) {
            $status = 'failed_unreadable';
            $data['error'] = 'Only part of this document could be read.';
        }

        if (! in_array($status, ['ready', 'needs_clarification', 'failed_unreadable'], true)) {
            $status = 'failed_unreadable';
        }

        $current->update([
            'status' => $status,
            'pages_total' => $pagesTotal,
            'pages_processed' => $pagesProcessed,
            'mismatch_ratio' => (float) ($data['mismatch_ratio'] ?? 0.0),
            'extracted_fields' => is_array($data['fields'] ?? null) ? $data['fields'] : [],
            'passages' => is_array($data['passages'] ?? null) ? $data['passages'] : [],
            'flags' => is_array($data['flags'] ?? null) ? $data['flags'] : [],
            'failure_reason' => is_string($data['error'] ?? null) ? $data['error'] : null,
        ]);

        // Log extraction outcome without saving raw CV text in the audit table
        Audit::record('cv.extracted', $current->user_id, $current, [
            'status' => $status,
            'pages_processed' => $pagesProcessed,
        ]);
    }

    /**
     * Run runner/extract_cv.py and decode its JSON output.
     *
     * @return array<string, mixed>|null
     */
    private function runExtractor(string $pythonBin, string $fullPath): ?array
    {
        try {
            $result = Process::timeout(120)->run([
                $pythonBin,
                base_path('runner/extract_cv.py'),
                $fullPath,
            ]);

            if (! $result->successful()) {
                return null;
            }

            $decoded = json_decode(trim($result->output()), true);

            return is_array($decoded) ? $decoded : null;
        } catch (Throwable) {
            return null;
        }
    }

    private function discard(CvDocument $document): void
    {
        $document->deleteStoredFile();
        Audit::record('cv.expired_removed', $document->user_id, $document);
        $document->delete();
    }

    // If an unexpected error crashes the background job, mark the CV as failed instead of leaving it stuck
    public function failed(Throwable $exception): void
    {
        $document = CvDocument::find($this->documentId);
        if ($document === null) {
            return;
        }

        $document->update([
            'status' => 'failed_unreadable',
            'failure_reason' => 'Extraction failed due to a server error. Please upload your CV again.',
        ]);
    }
}
