# CleanBreath Code Quality Guide

CleanBreath enforces strict static analysis, modular file boundaries, centralized error handling, and WCAG 2.2 AA accessibility across all TypeScript, React, Express, and Firestore rules files.

## Architecture Principles

- **Modular File & Complexity Limits**: Keep source modules under 250 lines, React screen components under 150 lines, functions focused (target `<= 40` lines), and cognitive complexity `<= 10` (`sonarjs/cognitive-complexity`).
- **Presentational UI + Extracted Hooks**: Keep state, async workflows, and side effects in `src/hooks/*` (`useCleanBreath`, `useAppShellState`, `useChatAssistant`, `useCommunityChecklistState`, `useGoogleChatSpaces`, `useOnboardingWizard`), leaving `src/components/*` cleanly typed and declarative.
- **Single Source of Constants**: Put all routes, timeouts, TTLs, limits, AQI breakpoints, storage keys, external endpoints, and the `gemini-4-hydrogen` model ID in `src/shared/constants.ts`.
- **Zero-Suppression & Strict TypeScript**: `tsconfig.json` enforces `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch`. Never use `any`, non-null `!`, `eslint-disable`, `console.*`, `window.confirm`/`alert`/`open`, or inline `style={{...}}` in `src/` or `scripts/`.

## Folder Organization & Conventions

- Every folder has a 1-line `README.md` summarizing its responsibility and an `index.ts` barrel for external consumers.
- Modules inside the same folder import siblings directly rather than through their own folder's `index.ts` barrel so `madge` reports zero circular dependencies.
- All exported functions, interfaces, schemas, and components carry concise JSDoc comments.
- Naming follows standard React (`PascalCase.tsx` components), hooks (`useCamelCase.ts`), shared schemas (`*.schema.ts`), and domain modules (`camelCase.ts`).

## Error Handling Policy

1. **Unified Error Hierarchy (`src/server/utils/errors.ts`)**: All operational errors use `AppError` (and subclasses `ValidationError`, `AuthError`, `ExternalServiceError`) carrying `{ code, status, safeMessage }`.
2. **Unified Route Mapping**: Express routes and `apiErrorHandler` map thrown errors through `sendErrorResponse(req, res, err)` / `toAppError(err)` so raw upstream payloads, stack traces, or keys are never returned to clients.
3. **Structured Server Logging**: Use `logInfo`, `logWarn`, and `logError` in `src/server/utils/logger.ts` (writing Cloud Logging JSON directly to `process.stdout`/`process.stderr`).

## Adding a New API Route

1. Define Zod request and response schemas in `src/shared/schemas/<feature>.schema.ts` and register the route path in `src/shared/constants.ts` (`API_ROUTES`).
2. Add pure prompt builders or domain logic in `src/server/prompts/` and `src/server/services/`, checking `checkAndIncrementAiBudget()` and returning a deterministic offline fallback on AI quota/unavailability.
3. Create the Express handler in `src/server/routes/<feature>.ts`, parse input via `validateBody()` or `parseWithSchema()`, propagate errors with `next(err)` / `sendErrorResponse()`, and export from `src/server/routes/index.ts`.
4. Mount the route in `src/server/app.ts` with `requireAppCheck` and `aiRateLimiter` if AI-backed, plus add client validation in `src/services/apiClient.ts` and tests under `tests/`.

## Adding a New UI Feature

1. Put stateful logic, timers, or API calls in a custom hook under `src/hooks/`.
2. Build accessible Tailwind components under `src/components/<domain>/` with explicit ARIA roles/labels, keyboard support, light/dark tokens (`src/index.css`), and localized strings (`src/i18n/translations.ts`).
3. Keep `npm run contrast-check` passing and verify rendered accessibility in `tests/a11y/`.

## Quality Gates & Commands

- `npm run quality` — runs `npm run lint` (`eslint . --max-warnings 0`), `npm run typecheck`, `npm run format:check`, `npm run knip`, and `npm run madge`.
- `npm run contrast-check` — verifies all 50 light and dark WCAG 2.2 AA contrast token pairs.
- `npm run test:coverage` — runs Vitest unit, integration, React component, and `axe-core` accessibility suites with V8 coverage thresholds (`85%` lines/functions/statements, `80%` branches).
- `npm run build` — compiles the Vite client bundle (`dist/`) and esbuild server bundle (`dist-server/server.js`).
