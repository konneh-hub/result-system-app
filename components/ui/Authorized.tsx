"use client";

import { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";

export function Authorized({ action, resource, children, fallback = null }: { action: string; resource: string; children: ReactNode; fallback?: ReactNode }) {
  const { hasPermission } = usePermissions();

  if (hasPermission(action, resource)) return <>{children}</>;
  return <>{fallback}</>;
}

export default Authorized;
