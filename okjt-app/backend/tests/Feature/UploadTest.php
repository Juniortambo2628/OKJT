<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/** The media library takes pictures and MP4s, judged by what the file is. */
class UploadTest extends TestCase
{
    use RefreshDatabase;

    private const SVG = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    private function upload(UploadedFile $file): TestResponse
    {
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();

        return $this->actingAs($admin, 'sanctum')->post('/api/upload', ['file' => $file], ['Accept' => 'application/json']);
    }

    private function sentAs(UploadedFile $file, string $name, string $mime): UploadedFile
    {
        return new UploadedFile($file->getRealPath(), $name, $mime, null, true);
    }

    public function test_a_picture_becomes_webp(): void
    {
        $path = $this->upload(UploadedFile::fake()->image('team.jpg', 2400, 1200))->assertCreated()->assertJson(['mime' => 'image/webp'])->json('path');

        $this->assertStringEndsWith('.webp', $path);
        $this->assertSame('image/webp', Storage::disk('public')->mimeType($path));
    }

    public function test_a_picture_is_treated_as_one_whatever_type_it_is_sent_as(): void
    {
        $picture = UploadedFile::fake()->image('team.png');

        $this->upload($this->sentAs($picture, 'team.txt', 'text/plain'))->assertCreated()->assertJson(['mime' => 'image/webp']);
    }

    public function test_an_svg_is_refused(): void
    {
        $svg = UploadedFile::fake()->createWithContent('logo.svg', self::SVG);

        $this->upload($svg)->assertUnprocessable();
        $this->upload($this->sentAs($svg, 'logo.png', 'image/png'))->assertUnprocessable();
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_an_svg_from_before_is_downloaded_when_opened(): void
    {
        Storage::disk('public')->put('uploads/old.svg', self::SVG);
        Storage::disk('public')->put('uploads/new.png', UploadedFile::fake()->image('new.png')->getContent());

        $old = $this->get('/api/storage/uploads/old.svg')->assertOk();
        $this->assertStringStartsWith('image/svg+xml', $old->headers->get('Content-Type'));
        $old->assertHeader('Content-Disposition', 'attachment');

        $this->get('/api/storage/uploads/new.png')->assertOk()->assertHeaderMissing('Content-Disposition');
    }
}
