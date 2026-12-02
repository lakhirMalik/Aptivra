<?php

namespace Tests\Feature;

use App\Jobs\ExtractCvDocument;
use App\Jobs\ScanCvDocument;
use App\Models\CvDocument;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CvExtractionTest extends TestCase
{
    use RefreshDatabase;

    private function createCleanDocument(User $user): CvDocument
    {
        Storage::disk('local')->put('cv/clean/sample.pdf', "%PDF-1.4\ncontent");

        return CvDocument::create([
            'user_id' => $user->id,
            'original_name' => 'sample.pdf',
            'mime' => 'application/pdf',
            'size' => 1024,
            'sha256' => hash('sha256', 'sample'),
            'storage_path' => 'cv/clean/sample.pdf',
            'status' => 'clean',
            'expires_at' => now()->addHours(24),
        ]);
    }

    public function test_clean_scan_dispatches_extraction_job(): void
    {
        Storage::fake('local');
        Queue::fake();
        $user = User::factory()->create();

        $id = $this->actingAs($user)
            ->postJson('/cv-documents', ['file' => UploadedFile::fake()->createWithContent('cv.pdf', "%PDF-1.4\n")])
            ->assertCreated()
            ->json('id');

        Process::fake(fn () => Process::result(exitCode: 0));
        (new ScanCvDocument($id))->handle();

        Queue::assertPushed(ExtractCvDocument::class);
    }

    public function test_extraction_saves_ready_fields_and_passages(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $doc = $this->createCleanDocument($user);

        $json = json_encode([
            'status' => 'ready',
            'pages_total' => 1,
            'pages_processed' => 1,
            'mismatch_ratio' => 0.0,
            'passages' => [
                ['id' => 'p1-1', 'page' => 1, 'source' => 'native', 'text' => 'Areeba Siddiqui'],
            ],
            'fields' => [
                'name' => 'Areeba Siddiqui',
                'email' => 'areeba@example.com',
                'skills' => ['React', 'TypeScript'],
                'experience' => [],
                'education' => [],
                'projects' => [],
            ],
            'flags' => [],
            'error' => null,
        ]);

        Process::fake(fn () => Process::result(output: (string) $json, exitCode: 0));
        (new ExtractCvDocument($doc->id))->handle();

        $doc->refresh();
        $this->assertSame('ready', $doc->status);
        $this->assertSame(1, $doc->pages_total);
        $this->assertSame('Areeba Siddiqui', $doc->extracted_fields['name']);
        $this->assertSame('p1-1', $doc->passages[0]['id']);
        $this->assertDatabaseHas('audit_events', ['event' => 'cv.extracted', 'subject_id' => $doc->id]);
    }

    public function test_hidden_text_sets_needs_clarification_status(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $doc = $this->createCleanDocument($user);

        $json = json_encode([
            'status' => 'needs_clarification',
            'pages_total' => 1,
            'pages_processed' => 1,
            'mismatch_ratio' => 0.25,
            'passages' => [],
            'fields' => ['name' => 'Imran Sheikh'],
            'flags' => ['hidden_text'],
            'error' => 'Hidden text mismatch detected.',
        ]);

        Process::fake(fn () => Process::result(output: (string) $json, exitCode: 0));
        (new ExtractCvDocument($doc->id))->handle();

        $doc->refresh();
        $this->assertSame('needs_clarification', $doc->status);
        $this->assertSame(['hidden_text'], $doc->flags);
    }

    public function test_partial_pages_never_produce_ready_status(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $doc = $this->createCleanDocument($user);

        $json = json_encode([
            'status' => 'ready',
            'pages_total' => 2,
            'pages_processed' => 1,
            'mismatch_ratio' => 0.0,
            'passages' => [],
            'fields' => [],
            'flags' => [],
            'error' => null,
        ]);

        Process::fake(fn () => Process::result(output: (string) $json, exitCode: 0));
        (new ExtractCvDocument($doc->id))->handle();

        $this->assertSame('failed_unreadable', $doc->fresh()->status);
    }

    public function test_expired_document_is_discarded_before_extraction(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $doc = $this->createCleanDocument($user);

        $this->travel(25)->hours();
        (new ExtractCvDocument($doc->id))->handle();

        $this->assertDatabaseMissing('cv_documents', ['id' => $doc->id]);
        Storage::disk('local')->assertMissing('cv/clean/sample.pdf');
    }
}
