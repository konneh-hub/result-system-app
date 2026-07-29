import { redirect } from "next/navigation";
import { AuditLogsAdministrationViewer } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationAuditLogsPage() {
  try {
    await requirePermission("read", "auditLogs");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Audit log monitoring" description="Review administrative and system activity for compliance and governance." badge="Compliance">
      <AuditLogsAdministrationViewer />
    </AdminPageShell>
  );
}
