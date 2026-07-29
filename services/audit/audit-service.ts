import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export class AuditService {
  static async log(action: string, entityType: string, entityId: string, details?: string) {
    const session = await auth();
    const actorId = session?.user?.id ?? null;

    return prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId,
        details: details ?? null,
        actorId,
      },
    });
  }
}
