<?php

namespace Okjt\Kit\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Okjt\Kit\Health\Health;
use Okjt\Kit\Support\ApiResponse;

/**
 * The health page's data (the dashboard kit's AdminHealthPanel reads it).
 * Not routed by the kit: a project puts it behind its own admin middleware,
 * because the messages name its mail host and settings.
 *
 *   Route::get('/admin/health', HealthController::class)->middleware(['auth:sanctum', 'can:admin']);
 *
 * Answers 503 when a critical check (the database) fails, so an uptime
 * monitor pointed at it sees the outage.
 */
class HealthController extends Controller
{
    use ApiResponse;

    public function __invoke(): JsonResponse
    {
        $report = Health::run();

        return $this->successResponse($report, $report['status'] === 'healthy' ? 'All systems working' : 'Something needs a look',
            $report['status'] === 'down' ? 503 : 200);
    }
}
