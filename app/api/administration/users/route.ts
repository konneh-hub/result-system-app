import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { createUserSchema } from "@/validation/administration/user";
import { AuditService } from "@/services/audit/audit-service";

const formatUser = (user: any) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role?.name ?? null,
  roleId: user.roleId,
  status: user.deletedAt
    ? "deactivated"
    : user.lockedUntil && user.lockedUntil > new Date()
    ? "suspended"
    : "active",
  lockedUntil: user.lockedUntil?.toISOString() ?? null,
  deletedAt: user.deletedAt?.toISOString() ?? null,
  lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
});

export async function GET(request: Request) {
  try {
    await requirePermission("read", "users");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const roleId = url.searchParams.get("roleId")?.trim() ?? "";
  const status = url.searchParams.get("status")?.trim() ?? "all";
  const page = Math.max(Number(url.searchParams.get("page") ?? "1"), 1);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? "10"), 1), 100);

  const where: Record<string, any> = { AND: [] };

  if (search) {
    where.AND.push({
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    });
  }

  if (roleId) {
    where.AND.push({ roleId });
  }

  const now = new Date();
  if (status === "active") {
    where.AND.push({ deletedAt: null });
    where.AND.push({
      OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
    });
  }

  if (status === "suspended") {
    where.AND.push({ deletedAt: null });
    where.AND.push({ lockedUntil: { gt: now } });
  }

  if (status === "deactivated") {
    where.AND.push({ deletedAt: { not: null } });
  }

  const normalizedWhere = where.AND.length > 0 ? where : {};

  const [total, users] = await prisma.$transaction([
    prisma.user.count({ where: normalizedWhere }),
    prisma.user.findMany({
      where: normalizedWhere,
      include: { role: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return NextResponse.json({
    items: users.map(formatUser),
    total,
    page,
    limit,
  });
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "users");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();

  try {
    const parsed = createUserSchema.parse(body);
    const password = typeof body.password === "string" ? body.password.trim() : "";

    if (!password || password.length < 8) {
      return new NextResponse("Password must be at least 8 characters.", { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.email } });
    if (existing) {
      return new NextResponse("A user with that email already exists.", { status: 409 });
    }

    const hashedPassword = await hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        password: hashedPassword,
        role: { connect: { id: parsed.roleId } },
      },
      include: { role: true },
    });

    await AuditService.log(
      "create",
      "User",
      user.id,
      `Created user ${user.email} with role ${user.role?.name ?? "unknown"}`,
    );

    return NextResponse.json(formatUser(user));
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to create user.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "users");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const roleId = typeof body?.roleId === "string" ? body.roleId : undefined;
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const email = typeof body?.email === "string" ? body.email.trim() : undefined;
  const password = typeof body?.password === "string" ? body.password.trim() : undefined;
  const action = typeof body?.action === "string" ? body.action : undefined;

  if (!id) {
    return new NextResponse("User ID is required.", { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (name) data.name = name;
  if (email) data.email = email;
  if (roleId) data.role = { connect: { id: roleId } };
  if (password) {
    if (password.length < 8) {
      return new NextResponse("Password must be at least 8 characters.", { status: 400 });
    }
    data.password = await hash(password, 12);
  }

  if (action === "activate") {
    data.lockedUntil = null;
    data.deletedAt = null;
  }

  if (action === "suspend") {
    data.lockedUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }

  if (action === "deactivate") {
    data.deletedAt = new Date();
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });

    await AuditService.log(
      action ?? "update",
      "User",
      user.id,
      `Updated user ${user.email} ${action ? `action=${action}` : `field update`}`,
    );

    return NextResponse.json(formatUser(user));
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update user.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "users");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("User ID is required.", { status: 400 });
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: { role: true },
    });

    await AuditService.log("delete", "User", user.id, `Soft deleted user ${user.email}`);
    return NextResponse.json({ id: user.id });
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete user.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
