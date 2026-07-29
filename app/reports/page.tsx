import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions/server";

export default async function ReportsPage() {
  try {
    await requirePermission("read", "reports");
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-8">
      <Card title="Reports" description="Access university performance and administrative reports.">
        <p className="text-sm text-slate-600">
          Reports are secured and only visible to authorized administrators.
        </p>
      </Card>
    </div>
  );
}
