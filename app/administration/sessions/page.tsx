import { redirect } from "next/navigation";
import { SessionsAdministrationManager } from "@/components/administration/AdminPages";
import { AdminPageShell } from "@/components/administration/AdminPageShell";
import { requirePermission } from "@/lib/permissions/server";

export default async function AdministrationSessionsPage() {
  try {
    await requirePermission("read", "sessions");
  } catch {
    redirect("/dashboard");
  }

  return (
    <AdminPageShell title="Academic sessions" description="Control academic session calendars and related timelines." badge="Calendar">
      <SessionsAdministrationManager />
    </AdminPageShell>
  );
}
