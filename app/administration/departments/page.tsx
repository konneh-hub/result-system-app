import { redirect } from "next/navigation";
import { DepartmentsAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationDepartmentsPage() {
  try {
    await requirePermission("read", "departments");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Department administration" description="Manage departments and their relationships with faculties." badge="Academic structure">
      <DepartmentsAdministrationManager />
    </AdminPageShell>
  );
}
