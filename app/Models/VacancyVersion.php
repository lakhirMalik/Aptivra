<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VacancyVersion extends Model
{
    protected $guarded = [];

    protected $casts = ['criteria' => 'array', 'published_at' => 'datetime'];
}
