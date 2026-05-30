import { describe, expect, it } from 'vitest';
import { InMemoryRepo } from './repo';
import type { ProjectDTO } from './repo';

const sample: ProjectDTO[] = [
  {
    id: 'proj-brand',
    name: 'Brand Refresh',
    customerId: 'cus-acme',
    leadId: 'col-mina',
    status: 'Active',
    budget: 30000,
    hourlyRate: 130,
    startDate: '2025-01-01',
    endDate: '2025-03-31',
    summary: 'Refresh brand system',
    memberIds: ['col-mina', 'col-jonas'],
  },
  {
    id: 'proj-platform',
    name: 'Platform Buildout',
    customerId: 'cus-orbit',
    leadId: 'col-sara',
    status: 'Planning',
    budget: 50000,
    hourlyRate: 115,
    startDate: '2025-02-15',
    endDate: '2025-06-30',
    summary: 'Phase 1 platform delivery',
    memberIds: ['col-sara'],
  },
];

describe('InMemoryRepo', () => {
  it('lists seeded projects as ProjectDTOs', async () => {
    const repo = new InMemoryRepo(sample);
    const rows = await repo.listProjects('demo');
    expect(rows).toHaveLength(2);
    expect(rows[0].id).toBe('proj-brand');
    expect(rows[0].status).toBe('Active');
    expect(rows[0].memberIds).toEqual(['col-mina', 'col-jonas']);
    expect(rows[1].name).toBe('Platform Buildout');
  });

  it('returns an empty list when nothing is seeded', async () => {
    const repo = new InMemoryRepo();
    await expect(repo.listProjects('demo')).resolves.toEqual([]);
  });

  it('returns a defensive copy of the underlying array', async () => {
    const repo = new InMemoryRepo(sample);
    const rows = await repo.listProjects('demo');
    rows.pop();
    const rowsAgain = await repo.listProjects('demo');
    expect(rowsAgain).toHaveLength(2);
  });
});
