# Local Database Setup

AgencyOS is **local-first**. The default datasource is SQLite — zero Docker, zero Postgres, zero setup beyond `npm install`. PostgreSQL is still fully supported as an alternative when you need it.

## Prerequisites

- Node.js 22+
- npm

## Quick start (SQLite — default)

```bash
cp .env.example .env
npm run db:push
npm run db:seed
```

That's it. The SQLite database file lives at `prisma/dev.db` and is gitignored.

The default `DATABASE_URL` is:

```text
file:./dev.db
```

## Useful commands

```bash
npm run db:validate   # Validate the Prisma schema
npm run db:generate   # Regenerate the Prisma client
npm run db:push       # Apply schema changes to the local SQLite db
npm run db:seed       # Load demo data
npm run db:studio     # Open Prisma Studio
```

To start clean, delete `prisma/dev.db` and re-run `npm run db:push && npm run db:seed`.

## Workspace scoping rule

Every operational model has a `workspaceId`. Future reads and writes must verify that the signed-in user is a member of the active workspace before accessing data.

---

## Alternative: PostgreSQL

If you want to develop against Postgres (closer to prod, better decimal precision, etc.), swap the datasource:

### Prerequisites

- Docker with Compose support

### Steps

1. In `prisma/schema.prisma`, change the `datasource db` provider from `"sqlite"` to `"postgresql"`.
2. In `.env`, comment out the SQLite `DATABASE_URL` and uncomment the Postgres one:

   ```text
   DATABASE_URL="postgresql://agencyos:***@localhost:5432/agencyos?schema=public"
   ```

3. Start Postgres and apply the schema:

   ```bash
   docker compose up -d postgres
   npm run db:push
   npm run db:seed
   ```

### Stop / clean

```bash
docker compose down       # stop
docker compose down -v    # stop and delete the volume
```

### Note on Decimal precision

The shipped schema uses `Float` for monetary/rate fields so it works on both SQLite and Postgres. When migrating to Postgres for production, you can re-introduce `Decimal @db.Decimal(p, s)` native types on those fields for exact 2-digit precision.

## Querying via the API

The Next.js Route Handler at `/api/projects` returns Projects for a given workspace via the `PrismaRepo` (which implements the generic `Repo` interface defined in `src/server/repo.ts`).

```bash
curl http://localhost:3000/api/projects?workspaceId=demo
```

The response is a JSON array of `ProjectDTO` objects whose field names match the domain `Project` type in `src/domain.ts`, so existing UI code can consume it unchanged. Tests use the `InMemoryRepo` from the same module to avoid hitting SQLite.
