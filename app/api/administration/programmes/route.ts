import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "programmes");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const programmes = await prisma.programme.findMany({ include: { department: true } });
  return NextResponse.json(programmes);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "programmes");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const departmentId = typeof body?.departmentId === "string" ? body.departmentId : "";

  if (!name || !departmentId) {
    return new NextResponse("Programme name and departmentId are required.", { status: 400 });
  }

  const programme = await prisma.programme.create({
    data: {
      name,
      department: { connect: { id: departmentId } },
    },
    include: { department: true },
  });

  return NextResponse.json(programme);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "programmes");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const departmentId = typeof body?.departmentId === "string" ? body.departmentId : undefined;

  if (!id) {
    return new NextResponse("Programme ID is required.", { status: 400 });
  }

  try {
    const programme = await prisma.programme.update({
      where: { id },
      data: {
        name,
        department: departmentId ? { connect: { id: departmentId } } : undefined,
      },
      include: { department: true },
    });
    return NextResponse.json(programme);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update programme.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "programmes");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Programme ID is required.", { status: 400 });
  }

  try {
    const programme = await prisma.programme.delete({ where: { id } });
    return NextResponse.json(programme);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete programme.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
