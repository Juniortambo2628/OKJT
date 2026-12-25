<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Support\Facades\Route;
use Okjt\Kit\Site\PageTags;
use Okjt\Kit\Tests\TestCase;

/** What a link preview and a search engine read, in the HTML the server sends. */
class PageTagsTest extends TestCase
{
    private const HTML = "<!doctype html><html><head>\n    <title>Built</title>\n    <meta name=\"description\" content=\"Built words\" />\n    <meta name=\"theme-color\" content=\"#000\" />\n  </head><body><div id=\"root\"></div></body></html>";

    private string $file;

    protected function setUp(): void
    {
        parent::setUp();
        $this->file = tempnam(sys_get_temp_dir(), 'seo');
        config(['okjt.site.tags' => $this->file]);
        $this->write();
    }

    protected function tearDown(): void
    {
        @unlink($this->file);
        parent::tearDown();
    }

    private function write(array $more = []): void
    {
        file_put_contents($this->file, json_encode(array_merge([
            'origin' => 'https://example.test',
            'siteName' => 'Example',
            'locale' => 'en_KE',
            'defaultTitle' => 'Example',
            'defaultDescription' => 'What the site is for.',
            'image' => ['src' => '/share.jpg', 'width' => 1200, 'height' => 630, 'alt' => 'The home page'],
            'pages' => [
                '/' => ['title' => 'Example', 'description' => 'Home words.'],
                '/about' => ['title' => 'About "us" & <you> | Example', 'description' => "About\n  words \$1.", 'image' => '/about.jpg'],
                '/old' => ['title' => 'Old', 'indexable' => false],
            ],
            'private' => [
                '/j/' => ['title' => 'A job', 'description' => 'Open it.'],
                '/j/sign/' => ['title' => 'Sign a job'],
            ],
        ], $more)));
    }

    public function test_a_page_gets_its_own_words_picture_and_address(): void
    {
        $html = PageTags::apply(self::HTML, 'about/');

        $this->assertStringContainsString('<title>About &quot;us&quot; &amp; &lt;you&gt; | Example</title>', $html);
        $this->assertStringContainsString('<meta name="description" content="About words $1." />', $html);
        $this->assertStringContainsString('<meta property="og:image" content="https://example.test/about.jpg" />', $html);
        $this->assertStringContainsString('<link rel="canonical" href="https://example.test/about" />', $html);
        $this->assertStringContainsString('<meta name="robots" content="index, follow" />', $html);
        $this->assertStringNotContainsString('Built', $html);
        $this->assertSame(1, substr_count($html, '<title>'));
        $this->assertStringContainsString('theme-color', $html);
        $this->assertStringContainsString('<div id="root"></div>', $html);
    }

    public function test_the_home_page_has_the_sites_picture_and_its_size(): void
    {
        $html = PageTags::apply(self::HTML, '/');

        foreach (['og:image" content="https://example.test/share.jpg"', 'og:image:width" content="1200"', 'og:image:height" content="630"', 'og:image:alt" content="The home page"', 'twitter:card" content="summary_large_image"', 'og:url" content="https://example.test/"'] as $tag) {
            $this->assertStringContainsString($tag, $html);
        }
    }

    public function test_a_private_page_says_only_the_words_for_its_kind(): void
    {
        $html = PageTags::apply(self::HTML, 'j/secret-token');

        $this->assertStringContainsString('<title>A job</title>', $html);
        $this->assertStringContainsString('<meta name="robots" content="noindex, nofollow" />', $html);
        $this->assertStringNotContainsString('secret-token', $html);
        $this->assertStringNotContainsString('canonical', $html);

        $this->assertStringContainsString('<title>Sign a job</title>', PageTags::apply(self::HTML, '/j/sign/secret-token'));
        // Any other page: the site's own words, kept out of search results.
        $html = PageTags::apply(self::HTML, '/jobs/a-name');
        $this->assertStringContainsString('<title>Example</title>', $html);
        $this->assertStringContainsString('noindex', $html);
        $this->assertStringNotContainsString('a-name', $html);
    }

    public function test_the_sitemap_lists_the_pages_search_engines_may_show(): void
    {
        Route::get('/sitemap.xml', [PageTags::class, 'sitemap']);

        $response = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
        $this->assertNotFalse(simplexml_load_string($response->getContent()));
        $response->assertSee('<loc>https://example.test/</loc>', false)->assertSee('<loc>https://example.test/about</loc>', false);
        $response->assertDontSee('/old')->assertDontSee('/j/');
    }

    public function test_without_the_builds_file_nothing_changes(): void
    {
        unlink($this->file);
        Route::get('/sitemap.xml', [PageTags::class, 'sitemap']);

        $this->assertSame(self::HTML, PageTags::apply(self::HTML, '/'));
        $this->get('/sitemap.xml')->assertNotFound();

        file_put_contents($this->file, 'not json');
        $this->assertSame(self::HTML, PageTags::apply(self::HTML, '/'));
    }
}
