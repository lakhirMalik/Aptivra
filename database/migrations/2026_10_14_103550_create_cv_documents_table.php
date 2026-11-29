<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cv_documents', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('user_id');
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->string('purpose', 30)->nullable()->default('one_off');
            $table->string('original_name');
            $table->string('mime', 127)->nullable();
            $table->unsignedInteger('size');
            $table->string('sha256', 64)->nullable();
            $table->string('storage_path')->nullable();
            $table->string('status', 30)->default('quarantined');
            $table->text('failure_reason')->nullable();
            $table->timestamp('expires_at')->index();

            $table->index('user_id');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cv_documents');
    }
};
