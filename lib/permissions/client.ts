import { PermissionAction, PermissionResource } from "@/types/permissions";

export type PermissionTuple = `${PermissionAction}:${PermissionResource}`;

export function toPermissionString(action: PermissionAction, resource: PermissionResource) {
  return `${action}:${resource}` as PermissionTuple;
}

export async function fetchCurrentUserPermissions() {
  const res = await fetch(`/api/auth/permissions`);
  if (!res.ok) return [] as string[];
  const data = await res.json();
  return data?.permissions ?? [];
}
