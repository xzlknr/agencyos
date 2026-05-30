// Prisma 7 doesn't export PrismaClient from '@prisma/client' until
// `prisma generate` materializes the client. Rather than depend on that
// codegen step (which CI doesn't run), we type the singleton against a
// minimal interface here. The real client lands in the follow-up PR that
// adds the Prisma 7 driver adapter and wires PrismaRepo into the route.
type PrismaClientLike = {
  $connect: () => Promise<void>;
  $disconnect: () => Promise<void>;
  project: {
    findMany: (args?: unknown) => Promise<unknown[]>;
  };
};

declare global {
  var __prisma: PrismaClientLike | undefined;
}

// Stub instance — never instantiated by the current route handler.
// PrismaRepo accepts this shape so it's ready for the adapter PR.
const stub: PrismaClientLike = {
  $connect: async () => undefined,
  $disconnect: async () => undefined,
  project: {
    findMany: async () => {
      throw new Error('PrismaRepo not wired: install Prisma 7 driver adapter and instantiate a real PrismaClient.');
    },
  },
};

export const prisma: PrismaClientLike = globalThis.__prisma ?? stub;

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

export type PrismaClient = PrismaClientLike;
