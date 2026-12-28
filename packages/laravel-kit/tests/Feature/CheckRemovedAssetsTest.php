<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Okjt\Kit\Tests\TestCase;

/** A deploy stops when it would remove a picture that saved content uses. Lifted from TFE. */
class CheckRemovedAssetsTest extends TestCase
{
    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->text('body')->nullable();
        });

        $this->dir = sys_get_temp_dir().'/okjt-assets-'.Str::random(8);
        foreach (['live/assets/img/kept.jpg', 'live/assets/img/old photo.jpg', 'new/assets/img/kept.jpg', 'live/img/logo.png', 'new/img/other.png'] as $path) {
            File::ensureDirectoryExists(dirname("{$this->dir}/{$path}"));
            File::put("{$this->dir}/{$path}", 'x');
        }
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->dir);
        Schema::dropIfExists('pages');
        parent::tearDown();
    }

    private function check(string $live = 'live', array $options = [])
    {
        return $this->artisan('okjt:check-removed-assets', ['live' => "{$this->dir}/{$live}", '--new' => "{$this->dir}/new"] + $options);
    }

    public function test_it_passes_when_nothing_saved_uses_a_removed_file(): void
    {
        DB::table('pages')->insert(['body' => '/assets/img/kept.jpg']);
        DB::table('pages')->insert(['body' => '/assets/img/never-existed.jpg']);

        $this->check()->expectsOutputToContain('1 asset file(s) removed')->assertSuccessful();
        $this->check('nothing-here')->assertSuccessful();
    }

    public function test_it_fails_on_a_saved_path_however_it_is_written(): void
    {
        foreach (['/assets/img/old photo.jpg', 'https://example.test/assets/img/old%20photo.jpg', json_encode(['image' => '/assets/img/old photo.jpg'])] as $body) {
            DB::table('pages')->delete();
            DB::table('pages')->insert(['body' => $body]);

            $this->check()->expectsOutputToContain('pages.body still uses assets/img/old photo.jpg')->assertFailed();
        }
    }

    public function test_it_compares_the_directory_it_is_given(): void
    {
        DB::table('pages')->insert(['body' => '/img/logo.png']);

        $this->check()->assertSuccessful();
        $this->check(options: ['--dir' => 'img'])->expectsOutputToContain('pages.body still uses img/logo.png')->assertFailed();
    }
}
