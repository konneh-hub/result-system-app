"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

type AuthSession = {
  user?: {
    role?: string | null;
  };
};

export function usePermissions() {
  const { data: session } = useSession() as { data?: AuthSession | null };
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!session?.user?.role) {
        setPermissions([]);
        return;
      }

      const res = await fetch("/api/auth/permissions");
      if (!res.ok) {
        setPermissions([]);
        return;
      }

      const data = await res.json();
      if (mounted) setPermissions(data.permissions ?? []);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [session?.user?.role]);

  const hasPermission = useMemo(() => {
    return (action: string, resource: string) => {
      const required = `${action}:${resource}`;
      return permissions.includes(required);
    };
  }, [permissions]);

  return { hasPermission, permissions } as const;
}
