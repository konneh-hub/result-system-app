import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "roles");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const roles = await prisma.role.findMany({ include: { permissions: { include: { permission: true } } } });

  return NextResponse.json(
    roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      permissions: r.permissions.map((p: any) => ({ action: p.permission.action, resource: p.permission.resource })),
    }))
  );
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "roles");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const { name, description, permissions = [] } = body as { name: string; description?: string; permissions?: Array<{ action: string; resource: string; description?: string | null }> };
  const role = await prisma.role.create({
    data: {
      name,
      description,
      permissions: {
        create: permissions.map((p: { action: string; resource: string; description?: string | null }) => ({ permission: { connectOrCreate: { where: { action_resource: { action: p.action, resource: p.resource } }, create: { action: p.action, resource: p.resource, description: p.description ?? null } } } })),
      },
    },
    include: { permissions: { include: { permission: true } } },
  });

  return NextResponse.json(role);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "roles");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const description = typeof body?.description === "string" ? body.description.trim() : undefined;
  const permissions = Array.isArray(body?.permissions) ? body.permissions : undefined;

  if (!id) {
    return new NextResponse("Role ID is required.", { status: 400 });
  }

  try {
    const data: any = { name, description };

    if (permissions) {
      data.permissions = {
        deleteMany: {},
        create: permissions.map((p: { action: string; resource: string; description?: string | null }) => ({
          permission: {
            connectOrCreate: {
              where: { action_resource: { action: p.action, resource: p.resource } },
              create: { action: p.action, resource: p.resource, description: p.description ?? null },
            },
          },
        })),
      };
    }

    const role = await prisma.role.update({
      where: { id },
      data,
      include: { permissions: { include: { permission: true } } },
    });

    return NextResponse.json({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions.map((p) => ({ action: p.permission.action, resource: p.permission.resource })),
    });
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update role.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "roles");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Role ID is required.", { status: 400 });
  }

  try {
    const deleted = await prisma.role.delete({ where: { id } });
    return NextResponse.json({ id: deleted.id });
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete role.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
