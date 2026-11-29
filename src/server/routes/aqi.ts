import crypto from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { API_ROUTES } from '../../shared/constants';
import {
  AqiQuerySchema,
  type AirQualitySnapshot,
  type AqiQuery,
} from '../../shared/schemas/aqi.schema';
import { parseWithSchema } from '../middleware/validate';
import { getLiveAirQuality } from '../services/aqiService';
import { ValidationError } from '../utils/errors';

/**
 * Dependency overrides for GET /api/aqi route handler.
 */
export interface AqiRouterDeps {
  googleMapsApiKey?: string;
  fetchAirQuality?: (query: AqiQuery) => Promise<AirQualitySnapshot>;
}

function buildSnapshotEtag(snapshot: AirQualitySnapshot): string {
  const stablePayload = { ...snapshot, fetchedAt: undefined };
  const digest = crypto
    .createHash('sha1')
    .update(JSON.stringify(stablePayload))
    .digest('base64url');
  return `"${digest}"`;
}

function validateAqiQueryInput(rawQuery: unknown): AqiQuery {
  const data = parseWithSchema(AqiQuerySchema, rawQuery, 'Invalid AQI query parameters');
  const hasCoordinates = data.lat !== undefined && data.lng !== undefined;
  if (!data.city && !data.locality && !hasCoordinates) {
    throw new ValidationError('Provide either city/locality or lat/lng coordinates.');
  }
  return data;
}

async function handleAqiRequest(
  req: Request,
  res: Response,
  fetcher: (q: AqiQuery) => Promise<AirQualitySnapshot>,
): Promise<void> {
  const query = validateAqiQueryInput(req.query);
  const snapshot = await fetcher(query);
  const etag = buildSnapshotEtag(snapshot);
  res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
  res.setHeader('ETag', etag);

  const ifNoneMatch = req.header('If-None-Match');
  if (ifNoneMatch?.split(',').some((tag) => tag.trim() === etag)) {
    res.status(304).end();
    return;
  }

  res.status(200).json(snapshot);
}

/**
 * Creates GET /api/aqi route validating location query params and returning cached AQI + forecast
 * with Cache-Control and deterministic ETag/304 support.
 */
export function createAqiRouter(deps: AqiRouterDeps = {}): Router {
  const router = Router();
  const fetcher =
    deps.fetchAirQuality ??
    ((q: AqiQuery) =>
      getLiveAirQuality(
        q,
        deps.googleMapsApiKey === undefined ? {} : { googleMapsApiKey: deps.googleMapsApiKey },
      ));

  router.get(API_ROUTES.AQI, (req: Request, res: Response, next: NextFunction) => {
    void handleAqiRequest(req, res, fetcher).catch(next);
  });

  return router;
}
