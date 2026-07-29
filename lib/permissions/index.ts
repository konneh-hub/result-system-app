import { prisma } from "@/lib/prisma";
import { type PermissionResource, type PermissionAction, type RoleName } from "@/types/permissions";

export function buildPermission(action: PermissionAction, resource: PermissionResource) {
  return `${action}:${resource}`;
}

export async function userHasPermission(userId: string, action: PermissionAction, resource: PermissionResource) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: {
        include: { permissions: { include: { permission: true } } },
      },
    },
  });

  if (!user?.role) return false;
  return user.role.permissions.some((permission: { permission: { action: string; resource: string } }) => permission.permission.action === action && permission.permission.resource === resource);
}

export const rolePermissionMap: Record<RoleName, string[]> = {
  UNIVERSITY_ADMIN: [
    buildPermission("read", "dashboard"),
    buildPermission("read", "users"),
    buildPermission("create", "users"),
    buildPermission("update", "users"),
    buildPermission("delete", "users"),
    buildPermission("read", "roles"),
    buildPermission("create", "roles"),
    buildPermission("update", "roles"),
    buildPermission("delete", "roles"),
    buildPermission("read", "permissions"),
    buildPermission("create", "permissions"),
    buildPermission("update", "permissions"),
    buildPermission("delete", "permissions"),
    buildPermission("read", "faculties"),
    buildPermission("create", "faculties"),
    buildPermission("update", "faculties"),
    buildPermission("delete", "faculties"),
    buildPermission("read", "departments"),
    buildPermission("create", "departments"),
    buildPermission("update", "departments"),
    buildPermission("delete", "departments"),
    buildPermission("read", "programmes"),
    buildPermission("create", "programmes"),
    buildPermission("update", "programmes"),
    buildPermission("delete", "programmes"),
    buildPermission("read", "courses"),
    buildPermission("create", "courses"),
    buildPermission("update", "courses"),
    buildPermission("delete", "courses"),
    buildPermission("read", "sessions"),
    buildPermission("create", "sessions"),
    buildPermission("update", "sessions"),
    buildPermission("delete", "sessions"),
    buildPermission("read", "semesters"),
    buildPermission("create", "semesters"),
    buildPermission("update", "semesters"),
    buildPermission("delete", "semesters"),
    buildPermission("read", "grading"),
    buildPermission("create", "grading"),
    buildPermission("update", "grading"),
    buildPermission("delete", "grading"),
    buildPermission("read", "academicCalendars"),
    buildPermission("create", "academicCalendars"),
    buildPermission("update", "academicCalendars"),
    buildPermission("delete", "academicCalendars"),
    buildPermission("read", "notifications"),
    buildPermission("create", "notifications"),
    buildPermission("update", "notifications"),
    buildPermission("delete", "notifications"),
    buildPermission("read", "auditLogs"),
    buildPermission("read", "settings"),
    buildPermission("update", "settings"),
    buildPermission("read", "reports"),
    buildPermission("read", "backups"),
    buildPermission("create", "backups"),
  ],
  HOD: [
    buildPermission("read", "dashboard"),
    buildPermission("read", "departments"),
    buildPermission("read", "programmes"),
    buildPermission("read", "courses"),
    buildPermission("create", "allocations"),
    buildPermission("update", "allocations"),
    buildPermission("delete", "allocations"),
    buildPermission("read", "results"),
    buildPermission("review", "results"),
    buildPermission("approve", "results"),
    buildPermission("read", "complaints"),
    buildPermission("read", "reports"),
  ],
  LECTURER: [
    buildPermission("read", "courses"),
    buildPermission("create", "results"),
    buildPermission("update", "results"),
  ],
  DEAN: [
    buildPermission("review", "results"),
    buildPermission("approve", "results"),
  ],
  EXAM_OFFICER: [
    buildPermission("publish", "results"),
    buildPermission("create", "transcripts"),
  ],
  STUDENT: [
    buildPermission("read", "results"),
    buildPermission("read", "transcripts"),
  ],
};
