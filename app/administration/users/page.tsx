import { redirect } from "next/navigation";
import { UsersAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationUsersPage() {
  try {
    await requirePermission("read", "users");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="User administration" description="Create, review, and manage university user accounts, roles, and access status." badge="RBAC">
      <UsersAdministrationManager />
    </AdminPageShell>
  );
}
