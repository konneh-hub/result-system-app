import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "semesters");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const semesters = await prisma.semester.findMany({ include: { academicSession: true } });
  return NextResponse.json(
    semesters.map((semester) => ({
      id: semester.id,
      name: semester.name,
      academicSession: semester.academicSession.name,
      createdAt: semester.createdAt,
    })),
  );
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "semesters");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const academicSessionId = typeof body?.academicSessionId === "string" ? body.academicSessionId : "";

  if (!name || !academicSessionId) {
    return new NextResponse("Semester name and academic session ID are required.", { status: 400 });
  }

  const semester = await prisma.semester.create({
    data: {
      name,
      academicSession: { connect: { id: academicSessionId } },
    },
  });

  return NextResponse.json(semester);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "semesters");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const academicSessionId = typeof body?.academicSessionId === "string" ? body.academicSessionId : undefined;

  if (!id) {
    return new NextResponse("Semester ID is required.", { status: 400 });
  }

  try {
    const semester = await prisma.semester.update({
      where: { id },
      data: {
        name,
        academicSession: academicSessionId ? { connect: { id: academicSessionId } } : undefined,
      },
    });
    return NextResponse.json(semester);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update semester.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "semesters");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Semester ID is required.", { status: 400 });
  }

  try {
    const semester = await prisma.semester.delete({ where: { id } });
    return NextResponse.json(semester);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete semester.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
