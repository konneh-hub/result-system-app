import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const createPrismaClient = () => {
  try {
    return new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["query", "info", "warn", "error"] : ["error"],
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Prisma client fallback triggered:", error);
    }

    const fallbackClient = new Proxy(
      {},
      {
        get(_target, prop) {
          throw new Error(`Prisma client is unavailable: ${String(prop)}`);
        },
      },
    ) as PrismaClient;

    return fallbackClient;
  }
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
