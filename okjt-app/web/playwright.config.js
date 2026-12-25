import { defineConfig, devices } from '@playwright/test';

/*
 * The accessibility check (tests/accessibility): the built site and dashboard,
 * with the API beside them on a throwaway SQLite database of the seeders' content.
 *
 *   npm run build && npm run test:accessibility
 */
const API = 8022;
const SITE = 4182;
const DB = 'database/accessibility.sqlite';

export default defineConfig({
  testDir: 'tests/accessibility',
  fullyParallel: true,
  workers: 2,
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${SITE}`,
    locale: 'en-GB',
    timezoneId: 'Africa/Nairobi',
    contextOptions: { reducedMotion: 'reduce' },
    // Claude's cloud sessions have their own browser: PLAYWRIGHT_CHROMIUM=/opt/pw-browsers/chromium
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined },
  },
  webServer: [
    {
      command: [
        `php -r "touch('${DB}');"`,
        'php artisan migrate:fresh --seed --force',
        // PHP's own server, without opcache: GitHub's PHP setup turns on its JIT compiler with it,
        // and PHP crashed there (Tena-host 162).
        `cd public && php -q -d opcache.enable=0 -S 127.0.0.1:${API} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`,
      ].join(' && '),
      cwd: '../backend',
      url: `http://127.0.0.1:${API}/up`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        APP_ENV: 'local',
        DB_CONNECTION: 'sqlite',
        DB_DATABASE: DB,
        CACHE_STORE: 'array',
        SESSION_DRIVER: 'array',
        QUEUE_CONNECTION: 'sync',
        MAIL_MAILER: 'array',
        PHP_CLI_SERVER_WORKERS: '4',
      },
    },
    {
      command: `npx vite preview --host 127.0.0.1 --port ${SITE} --strictPort`,
      url: `http://127.0.0.1:${SITE}`,
      reuseExistingServer: false,
      env: { API_URL: `http://127.0.0.1:${API}` },
    },
  ],
});
