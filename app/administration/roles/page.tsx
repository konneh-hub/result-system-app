import { redirect } from "next/navigation";
import { RolesAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationRolesPage() {
  try {
    await requirePermission("read", "roles");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Role administration" description="Define and manage roles that control permissions across the university system." badge="Security">
      <RolesAdministrationManager />
    </AdminPageShell>
  );
}
