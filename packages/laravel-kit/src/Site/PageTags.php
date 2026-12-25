<?php

namespace Okjt\Kit\Site;

use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * Each page's title, description and link preview, written into the built
 * app's index.html before it is sent. WhatsApp, Facebook and LinkedIn read a
 * page without running its JavaScript, so tags the app sets itself
 * (@okjt/site's Seo) never reach them. From okjtech.co.ke's SpaController.
 *
 * The words come from public/seo.json, which the app's build writes from the
 * same `seo` settings its pages use, so they are written once:
 *
 *   { origin, siteName, locale, defaultTitle, defaultDescription,
 *     image: { src, width, height, alt },
 *     pages: { '/path': { title, description, image?, indexable? } },
 *     private: { '/j/': { title, description } } }
 *
 * A page that isn't in `pages` is kept out of search results. Its preview says
 * the words `private` has for the start of its address, or the site's own:
 * never a name, a price or anything else from inside it.
 */
class PageTags
{
    /** The app's index.html with the tags for this address. Unchanged while there is no seo.json. */
    public static function apply(string $html, string $path): string
    {
        $seo = self::settings();
        if ($seo === null || ! str_contains($html, '</head>')) {
            return $html;
        }

        // The build's own title and description give way to the page's.
        $html = preg_replace(['#\s*<title>.*?</title>#is', '#\s*<meta\s[^>]*name=["\']description["\'][^>]*>#i'], '', $html);
        $tags = '    '.implode("\n    ", self::tags($seo, $path))."\n  ";

        return substr_replace($html, $tags, strpos($html, '</head>'), 0);
    }

    /** /sitemap.xml: every page search engines may show. */
    public static function sitemap(): Response
    {
        $seo = self::settings();
        abort_if($seo === null, 404);

        $urls = collect($seo['pages'] ?? [])
            ->reject(fn ($page) => ($page['indexable'] ?? true) === false)
            ->keys()
            ->map(fn ($path) => '  <url><loc>'.self::escape(self::address($seo, $path)).'</loc></url>')
            ->implode("\n");

        return response("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{$urls}\n</urlset>\n")
            ->header('Content-Type', 'application/xml; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    /** @return list<string> */
    private static function tags(array $seo, string $path): array
    {
        $path = '/'.trim($path, '/');
        $page = $seo['pages'][$path] ?? null;
        $indexable = $page !== null && ($page['indexable'] ?? true) !== false;
        $page ??= self::privateWords($seo, $path);

        $title = $page['title'] ?? $seo['defaultTitle'] ?? $seo['siteName'] ?? '';
        $description = Str::limit(Str::squish($page['description'] ?? $seo['defaultDescription'] ?? ''), 200);
        $image = $page['image'] ?? $seo['image'] ?? null;
        $image = is_string($image) ? ['src' => $image] : $image;
        // Only for a page anyone may find: a private address can be a key.
        $address = $indexable ? self::address($seo, $path) : null;

        $meta = fn (string $kind, string $name, $value) => filled($value) ? '<meta '.$kind.'="'.$name.'" content="'.self::escape($value).'" />' : null;

        return array_values(array_filter([
            '<title>'.self::escape($title).'</title>',
            $meta('name', 'description', $description),
            $meta('name', 'robots', $indexable ? 'index, follow' : 'noindex, nofollow'),
            $address ? '<link rel="canonical" href="'.self::escape($address).'" />' : null,
            $meta('property', 'og:type', 'website'),
            $meta('property', 'og:site_name', $seo['siteName'] ?? null),
            $meta('property', 'og:title', $title),
            $meta('property', 'og:description', $description),
            $meta('property', 'og:url', $address),
            $meta('property', 'og:locale', $seo['locale'] ?? null),
            ...($image ? [
                $meta('property', 'og:image', self::address($seo, $image['src'])),
                $meta('property', 'og:image:width', $image['width'] ?? null),
                $meta('property', 'og:image:height', $image['height'] ?? null),
                $meta('property', 'og:image:alt', $image['alt'] ?? null),
            ] : []),
            $meta('name', 'twitter:card', $image ? 'summary_large_image' : 'summary'),
            $meta('name', 'twitter:title', $title),
            $meta('name', 'twitter:description', $description),
            $image ? $meta('name', 'twitter:image', self::address($seo, $image['src'])) : null,
        ]));
    }

    /** The words for a private address, by the longest start that matches it. */
    private static function privateWords(array $seo, string $path): array
    {
        return collect($seo['private'] ?? [])
            ->filter(fn ($words, $start) => str_starts_with($path.'/', $start))
            ->sortByDesc(fn ($words, $start) => strlen($start))
            ->first() ?? [];
    }

    private static function address(array $seo, string $path): string
    {
        return preg_match('#^https?://#', $path) ? $path : rtrim($seo['origin'] ?? config('app.url'), '/').'/'.ltrim($path, '/');
    }

    private static function settings(): ?array
    {
        $file = config('okjt.site.tags') ?: public_path('seo.json');
        $seo = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;

        return is_array($seo) ? $seo : null;
    }

    private static function escape(mixed $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
