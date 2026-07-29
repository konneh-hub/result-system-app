import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions/server";

export default async function SettingsPage() {
  try {
    await requirePermission("read", "settings");
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-8">
      <Card title="System settings" description="Manage platform-wide administration settings.">
        <p className="text-sm text-slate-600">
          Only authorized administrators can access configuration and maintenance controls.
        </p>
      </Card>
    </div>
  );
}
