import { initialData } from '@/src/domain';
import { InMemoryRepo } from '@/src/server/repo';

export const dynamic = 'force-dynamic';

// Note: SQLite-backed PrismaRepo is wired (see src/server/repo.ts) but not
// yet instantiated here — Prisma 7 requires a driver adapter to construct
// PrismaClient, which lands in a follow-up PR. Until then, this endpoint
// proves the Repo seam end-to-end against the in-memory seed data so the
// frontend can be migrated off localStorage on the same shape.
const repo = new InMemoryRepo(initialData.projects);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const workspaceId = url.searchParams.get('workspaceId') ?? 'demo';
  const projects = await repo.listProjects(workspaceId);
  return Response.json(projects);
}
