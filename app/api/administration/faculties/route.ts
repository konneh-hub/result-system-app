import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { createFacultySchema } from "@/validation/administration/faculty";

export async function GET() {
  try {
    await requirePermission("read", "faculties");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const faculties = await prisma.faculty.findMany({ include: { departments: true } });
  return NextResponse.json(faculties);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "faculties");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();

  try {
    const parsed = createFacultySchema.parse(body);
    const faculty = await prisma.faculty.create({ data: { name: parsed.name } });
    return NextResponse.json(faculty);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to create faculty.",
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "faculties");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;

  if (!id) {
    return new NextResponse("Faculty ID is required.", { status: 400 });
  }

  try {
    const faculty = await prisma.faculty.update({ where: { id }, data: { name } });
    return NextResponse.json(faculty);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update faculty.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "faculties");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Faculty ID is required.", { status: 400 });
  }

  try {
    const faculty = await prisma.faculty.delete({ where: { id } });
    return NextResponse.json(faculty);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete faculty.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
