# Loop 1: Next.js + Auth.js Shell

- Switched the primary app runtime from Vite to a Next.js App Router shell for `npm run dev` and `npm run build`.
- Added route pages for `/dashboard`, `/projects`, `/tickets`, `/time`, `/reports`, `/customers`, and `/team`.
- Scaffolded Auth.js v5 with a working credentials flow, optional GitHub provider wiring, and the `/api/auth/[...nextauth]` route handler.
- Preserved the existing SPA prototype by keeping the current React/Vite app reachable at `/prototype` and via `npm run dev:prototype`.
- Added Tailwind CSS v4, root layout wiring, and shell components that preserve the existing AgencyOS visual direction while the backend migration continues.

## Follow-ups

- Replace the temporary Auth.js demo credentials authorize flow with a Prisma user lookup and bcrypt password verification in the repo/data layer loop.

## Bridge strategy

- Front door: `/` → `/sign-in` if anon, `/prototype` if authed. The Vite SPA at `/prototype` is the canonical product surface during the L4–L9 migration; new App Router routes (`/dashboard` etc.) remain as no-op skeletons until each is rebuilt with design tokens from PR #79.
