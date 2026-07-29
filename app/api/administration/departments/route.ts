import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "departments");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const departments = await prisma.department.findMany({ include: { faculty: true } });
  return NextResponse.json(departments);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "departments");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const facultyId = typeof body?.facultyId === "string" ? body.facultyId : "";

  if (!name) {
    return new NextResponse("Department name is required.", { status: 400 });
  }

  if (!facultyId) {
    return new NextResponse("Faculty ID is required.", { status: 400 });
  }

  const department = await prisma.department.create({
    data: {
      name,
      faculty: { connect: { id: facultyId } },
    },
    include: { faculty: true },
  });

  return NextResponse.json(department);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "departments");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const facultyId = typeof body?.facultyId === "string" ? body.facultyId : undefined;

  if (!id) {
    return new NextResponse("Department ID is required.", { status: 400 });
  }

  try {
    const department = await prisma.department.update({
      where: { id },
      data: {
        name,
        faculty: facultyId ? { connect: { id: facultyId } } : undefined,
      },
      include: { faculty: true },
    });
    return NextResponse.json(department);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update department.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "departments");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Department ID is required.", { status: 400 });
  }

  try {
    const department = await prisma.department.delete({ where: { id } });
    return NextResponse.json(department);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete department.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
