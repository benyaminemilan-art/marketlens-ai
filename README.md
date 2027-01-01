# MarketLens AI — Stage 1

## Setup
1. Create a Supabase project.
2. SQL Editor: run the files in `supabase/migrations/` in order, once.
3. Authentication: add your one user (auto-confirm), then turn off "Allow new users to sign up".
4. `cp .env.example .env.local` and fill in the project URL and publishable key.
5. `npm install && npm run dev`, open http://localhost:3000.
6. In Settings: add the default feedback categories, then areas, products, sizes and retailer codes.

Installing on a phone needs the app served over HTTPS (for example, deployed to Vercel with the same two variables).

## Checks
`npm test` · `npm run typecheck` · `npm run build`

## Notes
- Offline: the unsent draft stays on the device. There is no sync queue, and the app needs a connection to open.
- Restore adds missing rows only. Use an empty project for a full restore.
- Translations are in `src/lib/i18n.ts`.

## Phase 2.1: AI analysis (chat mode)

Analyses are produced on request in a Claude chat (`supabase/chat_analysis.sql`) and stored in
`observation_ai_analyses`; the original observation is never changed. No API key is needed.
