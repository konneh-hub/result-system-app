import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "sessions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const sessions = await prisma.academicSession.findMany({ include: { semesters: true } });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "sessions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const startDate = typeof body?.startDate === "string" ? new Date(body.startDate) : null;
  const endDate = typeof body?.endDate === "string" ? new Date(body.endDate) : null;

  if (!name || !startDate || !endDate || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return new NextResponse("Academic session name, startDate and endDate are required.", { status: 400 });
  }

  if (startDate >= endDate) {
    return new NextResponse("startDate must be before endDate.", { status: 400 });
  }

  const academicSession = await prisma.academicSession.create({
    data: {
      name,
      startDate,
      endDate,
    },
  });

  return NextResponse.json(academicSession);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "sessions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const startDate = typeof body?.startDate === "string" ? new Date(body.startDate) : undefined;
  const endDate = typeof body?.endDate === "string" ? new Date(body.endDate) : undefined;

  if (!id) {
    return new NextResponse("Academic session ID is required.", { status: 400 });
  }

  if ((startDate && Number.isNaN(startDate.getTime())) || (endDate && Number.isNaN(endDate.getTime()))) {
    return new NextResponse("Dates must be valid.", { status: 400 });
  }

  try {
    const academicSession = await prisma.academicSession.update({
      where: { id },
      data: {
        name,
        startDate,
        endDate,
      },
    });

    return NextResponse.json(academicSession);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update academic session.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "sessions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Academic session ID is required.", { status: 400 });
  }

  try {
    const academicSession = await prisma.academicSession.delete({ where: { id } });
    return NextResponse.json(academicSession);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete academic session.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
