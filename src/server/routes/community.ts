import { Router, type NextFunction, type Request, type Response } from 'express';
import { API_ROUTES, LIMITS } from '../../shared/constants';
import {
  CommunityChecklistRequestSchema,
  type CommunityChecklist,
  type CommunityChecklistRequest,
} from '../../shared/schemas/community.schema';
import { createAiRateLimiter } from '../middleware/security';
import { getValidatedBody, validateBody } from '../middleware/validate';
import { generateCommunityChecklist } from '../services/communityService';
import type { GeminiClientOptions } from '../services/geminiClient';

/**
 * Dependency overrides for POST /api/community/checklist route handler.
 */
export interface CommunityRouterDeps {
  geminiApiKey?: string;
  aiRateLimitMax?: number;
  geminiOptions?: GeminiClientOptions;
  generateChecklist?: (req: CommunityChecklistRequest) => Promise<CommunityChecklist>;
}

/**
 * Creates POST /api/community/checklist route for apartment societies and schools
 * with strict AI rate limiting.
 */
export function createCommunityRouter(deps: CommunityRouterDeps = {}): Router {
  const router = Router();
  const generator =
    deps.generateChecklist ??
    ((body: CommunityChecklistRequest) =>
      generateCommunityChecklist(body, {
        ...(deps.geminiApiKey === undefined ? {} : { geminiApiKey: deps.geminiApiKey }),
        ...(deps.geminiOptions === undefined ? {} : { geminiOptions: deps.geminiOptions }),
      }));

  const handleCommunity = async (req: Request, res: Response): Promise<void> => {
    const checklist = await generator(getValidatedBody<CommunityChecklistRequest>(res, req));
    res.status(200).json(checklist);
  };

  router.post(
    API_ROUTES.COMMUNITY_CHECKLIST,
    createAiRateLimiter(deps.aiRateLimitMax ?? LIMITS.DEFAULT_AI_RATE_LIMIT),
    validateBody(CommunityChecklistRequestSchema),
    (req: Request, res: Response, next: NextFunction) => {
      void handleCommunity(req, res).catch(next);
    },
  );

  return router;
}
