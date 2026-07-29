import { redirect } from "next/navigation";
import { FacultiesAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationFacultiesPage() {
  try {
    await requirePermission("read", "faculties");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Faculty administration" description="Create and maintain faculties that organize the university’s academic structure." badge="Academic structure">
      <FacultiesAdministrationManager />
    </AdminPageShell>
  );
}
