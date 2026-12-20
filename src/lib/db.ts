import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" });
  return new PrismaClient({ adapter });
}

export const db: PrismaClient = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export const hasDatabase = Boolean(process.env.DATABASE_URL);

/**
 * Run a read against the database, returning `fallback` when no database is configured
 * or the query fails. Public pages use this so the site still renders from built-in defaults.
 */
export async function readOr<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDatabase) return fallback;
  try {
    return await query();
  } catch (error) {
    console.error("[db] read failed, using defaults:", error instanceof Error ? error.message : error);
    return fallback;
  }
}
