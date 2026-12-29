<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** A page of the site (web/src/App.jsx) that the server doesn't know answers 404 and noindex, though visitors see it. */
class EveryPageIsFoundTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_fixed_page_of_the_site_is_known_to_the_server(): void
    {
        $index = public_path('index.html');
        $kept = is_file($index) ? file_get_contents($index) : null;
        file_put_contents($index, '<html><head></head><body><div id="root"></div></body></html>');

        try {
            preg_match_all('#path="(/[^":*]*)"#', file_get_contents(base_path('../web/src/App.jsx')), $m);
            $this->assertGreaterThan(15, count($m[1]));
            foreach (array_diff(array_unique($m[1]), ['/portfolio']) as $path) { // /portfolio moves to /projects
                $this->assertSame(200, $this->get($path)->status(), $path);
            }
            $this->get('/sitemap.xml')->assertSee('/integrations</loc>', false);
        } finally {
            $kept === null ? unlink($index) : file_put_contents($index, $kept);
        }
    }
}
