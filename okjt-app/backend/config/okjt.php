<?php

/*
 * The OKJT kit's settings (okjt/laravel-kit). Only its security headers are
 * used here, so the package isn't auto-discovered (composer.json) and its
 * routes, schedule and commands stay out.
 */
return [
    'security_headers' => [
        'enabled' => true,
        'headers' => [
            'X-Frame-Options' => 'SAMEORIGIN',
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'Strict-Transport-Security' => 'max-age=31536000',
        ],
        // Who may put these pages in a frame, and what may run inside them. The
        // rest of the kit's policy (which hosts scripts, pictures and calls may
        // use) stays off until the signed-in pages are checked against it.
        'csp' => [
            'frame-ancestors' => ["'self'"],
            'base-uri' => ["'self'"],
            'object-src' => ["'self'"],
        ],
        'csp_extra' => [],
        'csp_report_only' => false,
    ],
];
