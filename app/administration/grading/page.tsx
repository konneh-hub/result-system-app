import { redirect } from "next/navigation";
import { GradingAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationGradingPage() {
  try {
    await requirePermission("read", "grading");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Grading policy administration" description="Define grading policies, effective periods, and active evaluation rules." badge="Assessment">
      <GradingAdministrationManager />
    </AdminPageShell>
  );
}
