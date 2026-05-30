import type { PrismaClient } from './prisma';
import type { Project, ProjectStatus } from '../domain';

export type ProjectDTO = Project;

const STATUS_MAP: Record<string, ProjectStatus> = {
  PLANNING: 'Planning',
  ACTIVE: 'Active',
  AT_RISK: 'At risk',
  DONE: 'Done',
  ARCHIVED: 'Done',
};

function toDateString(d: Date | null | undefined): string {
  if (!d) return '';
  return d.toISOString().slice(0, 10);
}

export interface Repo {
  listProjects(workspaceId: string): Promise<ProjectDTO[]>;
}

type PrismaProjectRow = {
  id: string;
  name: string;
  customerId: string;
  leadId: string | null;
  status: string;
  budget: number;
  hourlyRate: number;
  startDate: Date | null;
  endDate: Date | null;
  summary: string | null;
  members: { membership: { userId: string } }[];
};

export class PrismaRepo implements Repo {
  constructor(private readonly db: PrismaClient) {}

  async listProjects(workspaceId: string): Promise<ProjectDTO[]> {
    const rows = (await this.db.project.findMany({
      where: { workspaceId },
      include: { members: { include: { membership: { select: { userId: true } } } } },
      orderBy: { createdAt: 'asc' },
    })) as unknown as PrismaProjectRow[];

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      customerId: row.customerId,
      leadId: row.leadId ?? '',
      status: STATUS_MAP[row.status] ?? 'Planning',
      budget: row.budget,
      hourlyRate: row.hourlyRate,
      startDate: toDateString(row.startDate),
      endDate: toDateString(row.endDate),
      summary: row.summary ?? '',
      memberIds: row.members.map((m) => m.membership.userId),
    }));
  }
}

export class InMemoryRepo implements Repo {
  private readonly projects: ProjectDTO[];

  constructor(initial: ProjectDTO[] = []) {
    this.projects = initial;
  }

  async listProjects(_workspaceId: string): Promise<ProjectDTO[]> {
    void _workspaceId;
    return [...this.projects];
  }
}
