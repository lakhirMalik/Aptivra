<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add Week 9 CV extraction columns (pages, mismatch ratio, fields, passages, flags).
     */
    public function up(): void
    {
        Schema::table('cv_documents', function (Blueprint $table) {
            $table->unsignedInteger('pages_total')->nullable();
            $table->unsignedInteger('pages_processed')->nullable();
            $table->float('mismatch_ratio')->nullable();
            $table->json('extracted_fields')->nullable();
            $table->json('passages')->nullable();
            $table->json('flags')->nullable();
        });
    }

    /**
     * Remove extraction columns if rolled back.
     */
    public function down(): void
    {
        Schema::table('cv_documents', function (Blueprint $table) {
            $table->dropColumn([
                'pages_total',
                'pages_processed',
                'mismatch_ratio',
                'extracted_fields',
                'passages',
                'flags',
            ]);
        });
    }
};
