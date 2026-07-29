import { redirect } from "next/navigation";
import { SemestersAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationSemestersPage() {
  try {
    await requirePermission("read", "semesters");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Semester administration" description="Manage semesters that belong to academic sessions." badge="Calendar">
      <SemestersAdministrationManager />
    </AdminPageShell>
  );
}
