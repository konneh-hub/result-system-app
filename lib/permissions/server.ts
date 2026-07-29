import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { rolePermissionMap } from "@/lib/permissions";

export type PermissionString = `${string}:${string}`;

export async function getPermissionsForRoleName(roleName?: string) {
  if (!roleName) return [] as PermissionString[];

  const normalizedRole = roleName.trim();
  const role = await prisma.role.findUnique({
    where: { name: normalizedRole },
    include: { permissions: { include: { permission: true } } },
  });

  if (role?.permissions?.length) {
    return role.permissions.map((rp) => `${rp.permission.action}:${rp.permission.resource}` as PermissionString);
  }

  const fallback = rolePermissionMap[roleName as keyof typeof rolePermissionMap] ?? [];
  return fallback as PermissionString[];
}

export async function requirePermission(action: string, resource: string) {
  const session = await auth();
  const userId = session?.user?.id;
  let roleName = session?.user?.role as string | undefined;

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: { select: { name: true } } },
    });
    roleName = user?.role?.name ?? roleName;
  }

  const perms = await getPermissionsForRoleName(roleName);

  const required = `${action}:${resource}` as PermissionString;
  if (!perms.includes(required)) {
    const err: any = new Error("Forbidden");
    err.status = 403;
    throw err;
  }
}
