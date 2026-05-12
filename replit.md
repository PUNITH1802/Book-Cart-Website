# BookCart

A full-stack AI-powered e-commerce bookstore platform where users can discover, browse, and buy books. Features personalized AI recommendations and an AI chat assistant.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/bookcart run dev` — run the React frontend (port auto-assigned)
- `pnpm --filter @workspace/scripts run seed` — seed the database with sample books/categories
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`, `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS + shadcn/ui + Framer Motion + Wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- AI: OpenAI via Replit AI Integrations (gpt-5-mini)

## Where things live

- `lib/db/src/schema/` — Drizzle ORM schemas for all 7 tables
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/bookcart/src/pages/` — React pages
- `artifacts/bookcart/src/components/` — Shared UI components
- `scripts/src/seed.ts` — Database seed script

## Architecture decisions

- Custom token auth (SHA-256 + SESSION_SECRET) instead of JWT library — avoids external dependencies
- OpenAPI-first: spec drives both frontend hooks (Orval) and backend validation (Zod schemas)
- Guest cart/wishlist: unauthenticated users default to userId=1 for instant demo
- AI routes use OpenAI gpt-5-mini for cost efficiency on recommendations/chat
- Drizzle ORM with raw SQL for complex aggregations (dashboard stats)

## Product

- Homepage with hero, featured/trending books, category grid, AI CTA
- Browse page with search, category/price/sort filters and pagination
- Book detail with cover, reviews, AI review summary, add to cart/wishlist
- Shopping cart with quantity controls and one-click order placement
- Wishlist, order history, order detail pages
- AI assistant with chat and personalized book recommendations
- Admin dashboard with sales stats, top books, recent orders

## User preferences

- Build with TypeScript strict mode throughout
- Use Playfair Display (serif) for headings, Inter (sans) for body
- Warm amber/mahogany color palette matching an independent bookstore aesthetic
- No emojis in UI except where intentionally decorative

## Gotchas

- Always run `pnpm --filter @workspace/db run push` after schema changes
- Always run codegen after changing openapi.yaml: `pnpm --filter @workspace/api-spec run codegen`
- Custom fetch at `lib/api-client-react/src/custom-fetch.ts` auto-attaches Bearer token via `setAuthTokenGetter`
- Books /featured and /trending routes must come before /books/:id in Express routing
