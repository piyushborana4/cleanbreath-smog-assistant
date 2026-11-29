import { Router } from 'express';
import { API_ROUTES, APP_SERVICE_NAME } from '../../shared/constants';

/**
 * Creates the health-check route used by Cloud Run and uptime probes.
 */
export function createHealthRouter(): Router {
  const router = Router();

  router.get(API_ROUTES.HEALTH, (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: APP_SERVICE_NAME,
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
