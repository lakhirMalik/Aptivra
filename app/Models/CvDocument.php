<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

// CvDocument model stores an uploaded candidate CV, its scan/extraction status,
// extracted fields, passage references, and its 24-hour auto-expiry time.
class CvDocument extends Model
{
    protected $guarded = [];

    protected $casts = [
        'expires_at' => 'datetime',
        'mismatch_ratio' => 'float',
        'extracted_fields' => 'array',
        'passages' => 'array',
        'flags' => 'array',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isExpired(): bool
    {
        return now()->gte($this->expires_at);
    }

    /** Delete the stored CV file if a path is present. */
    public function deleteStoredFile(): void
    {
        if (is_string($this->storage_path) && $this->storage_path !== '') {
            Storage::disk('local')->delete($this->storage_path);
        }
    }
}
