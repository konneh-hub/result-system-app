import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "auditLogs");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(
    logs.map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      details: log.details,
      createdAt: log.createdAt,
    })),
  );
}
