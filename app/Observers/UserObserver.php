<?php

namespace App\Observers;

use App\Models\CvDocument;
use App\Models\User;
use App\Support\Audit;

class UserObserver
{
    public function deleting(User $user): void
    {
        CvDocument::query()
            ->where('user_id', $user->id)
            ->get()
            ->each(fn (CvDocument $document) => $document->deleteStoredFile());

        Audit::record('account.deleted', null, null, ['user_id' => $user->id]);
    }
}
