import { redirect } from "next/navigation";
import { PermissionsAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationPermissionsPage() {
  try {
    await requirePermission("read", "permissions");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Permission administration" description="Inspect and define core permission primitives that shape access control." badge="Access control">
      <PermissionsAdministrationManager />
    </AdminPageShell>
  );
}
