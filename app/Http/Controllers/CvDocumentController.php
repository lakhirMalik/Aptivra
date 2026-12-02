<?php

namespace App\Http\Controllers;

use App\Jobs\ScanCvDocument;
use App\Models\CvDocument;
use App\Support\Audit;
use App\Support\DocumentInspector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

// CvDocumentController handles Candidate CV uploads, safety quarantine, and 24h retention.
// Viva explanation:
// - Employer accounts are blocked from accessing or uploading candidate CVs (403 Forbidden).
// - Files are validated for PDF/DOCX format and maximum 5MB size.
// - Files are inspected for macro viruses or corrupt headers before acceptance.
// - Document is initially quarantined and scheduled for background safety scan.
// - An automatic 24-hour expiration timestamp is set for privacy.
class CvDocumentController extends Controller
{
    // Render the CV upload page for candidates
    public function page(Request $request): Response
    {
        abort_if(
            $request->user()->isEmployer() && ! $request->user()->is_admin,
            403,
            'Candidate CV upload is not available for employer accounts.'
        );

        $document = CvDocument::query()
            ->where('user_id', $request->user()->id)
            ->where('expires_at', '>', now())
            ->latest('id')
            ->first();

        return Inertia::render('cv-upload', [
            'current' => $document ? $this->payload($document) : null,
        ]);
    }

    // Upload and store a new CV file
    public function store(Request $request): JsonResponse
    {
        // Block employers from uploading candidate CVs
        abort_if(
            $request->user()->isEmployer() && ! $request->user()->is_admin,
            403,
            'Candidate CV upload is not available for employer accounts.'
        );

        // Validate file extension (only PDF or DOCX) and max size 5MB (5120 KB)
        $request->validate(['file' => 'required|file|extensions:pdf,docx|max:5120']);

        $file = $request->file('file');
        abort_unless($file instanceof UploadedFile, 422);

        // Inspect file for macros or corruption
        $problem = DocumentInspector::problem($file);
        if ($problem !== null) {
            throw ValidationException::withMessages(['file' => [$problem]]);
        }

        $userId = $request->user()->id;

        // Save file securely to quarantine directory with a unique UUID filename
        $path = Storage::disk('local')->putFileAs(
            'cv/quarantine',
            $file,
            Str::uuid().'.'.strtolower($file->getClientOriginalExtension())
        );
        abort_if($path === false, 500, 'The file could not be stored.');

        // Delete any existing older CVs for this candidate
        CvDocument::query()
            ->where('user_id', $userId)
            ->get()
            ->each(function (CvDocument $old) use ($userId): void {
                $old->deleteStoredFile();
                Audit::record('cv.replaced', $userId, $old);
                $old->delete();
            });

        // Create new CV database record with 24-hour expiration
        $document = CvDocument::create([
            'user_id' => $userId,
            'original_name' => $file->getClientOriginalName(),
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'sha256' => hash_file('sha256', $file->getRealPath()),
            'storage_path' => $path,
            'status' => 'quarantined',
            'expires_at' => now()->addHours(24),
        ]);

        // Audit the upload event
        Audit::record('cv.uploaded', $userId, $document, [
            'size' => $document->size,
            'extension' => strtolower($file->getClientOriginalExtension()),
        ]);

        // Dispatch background job to scan the document
        ScanCvDocument::dispatch($document->id);

        return response()->json($this->payload($document), 201);
    }

    // Retrieve status of an uploaded CV
    public function show(Request $request, CvDocument $cvDocument): JsonResponse
    {
        abort_unless($cvDocument->user_id === $request->user()->id && ! $cvDocument->isExpired(), 404);

        return response()->json($this->payload($cvDocument));
    }

    // Delete an uploaded CV
    public function destroy(Request $request, CvDocument $cvDocument): \Illuminate\Http\Response
    {
        abort_unless($cvDocument->user_id === $request->user()->id, 404);

        $cvDocument->deleteStoredFile();
        Audit::record('cv.deleted', $request->user()->id, $cvDocument);
        $cvDocument->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(CvDocument $document): array
    {
        return [
            'id' => $document->id,
            'original_name' => $document->original_name,
            'status' => $document->status,
            'failure_reason' => $document->failure_reason,
            'expires_at' => $document->expires_at->toIso8601String(),
            'pages_total' => $document->pages_total,
            'pages_processed' => $document->pages_processed,
            'mismatch_ratio' => $document->mismatch_ratio,
            'extracted_fields' => $document->extracted_fields,
            'passages' => $document->passages,
            'flags' => $document->flags ?? [],
        ];
    }
}
