<?php

use Illuminate\Support\Facades\Schedule;

// Run CV expiration and stuck-scan cleanup every 10 minutes
Schedule::command('cv:maintain')->everyTenMinutes();
