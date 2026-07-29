import { redirect } from "next/navigation";
import { ProgrammesAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationProgrammesPage() {
  try {
    await requirePermission("read", "programmes");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Programme administration" description="Create and track academic programmes linked to departments." badge="Academic structure">
      <ProgrammesAdministrationManager />
    </AdminPageShell>
  );
}
