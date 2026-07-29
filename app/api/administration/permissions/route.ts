import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "permissions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const permissions = await prisma.permission.findMany({ orderBy: { action: "asc" } });
  return NextResponse.json(permissions.map((permission) => ({
    id: permission.id,
    action: permission.action,
    resource: permission.resource,
    description: permission.description,
  })));
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "permissions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const action = typeof body?.action === "string" ? body.action.trim() : "";
  const resource = typeof body?.resource === "string" ? body.resource.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : undefined;

  if (!action || !resource) {
    return new NextResponse("Action and resource are required.", { status: 400 });
  }

  try {
    const permission = await prisma.permission.create({
      data: { action, resource, description },
    });
    return NextResponse.json(permission);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to create permission.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "permissions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const description = typeof body?.description === "string" ? body.description.trim() : undefined;

  if (!id) {
    return new NextResponse("Permission ID is required.", { status: 400 });
  }

  try {
    const updated = await prisma.permission.update({
      where: { id },
      data: { description },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update permission.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "permissions");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Permission ID is required.", { status: 400 });
  }

  try {
    const deleted = await prisma.permission.delete({ where: { id } });
    return NextResponse.json(deleted);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete permission.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
