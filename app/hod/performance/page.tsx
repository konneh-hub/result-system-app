import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodPerformancePage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const [courseCount, allocationCount, complaintCount, reviewCount] = await Promise.all([
    prisma.course.count({ where: { deletedAt: null } }),
    prisma.courseAllocation.count({ where: { deletedAt: null } }),
    prisma.resultComplaint.count({ where: { deletedAt: null } }),
    prisma.result.count({ where: { status: "DRAFT", deletedAt: null } }),
  ]);

  return (
    <div className="space-y-8">
      <Card title="Department performance" description="Monitor departmental throughput and follow-up areas.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/reports">
            <Button variant="secondary">Generate reports</Button>
          </Link>
          <Link href="/hod/complaints">
            <Button variant="secondary">Review complaints</Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Courses under review</p>
            <p className="mt-2 text-sm text-slate-600">{courseCount} courses available</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Allocation coverage</p>
            <p className="mt-2 text-sm text-slate-600">{allocationCount} active lecturer assignments</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Pending review queue</p>
            <p className="mt-2 text-sm text-slate-600">{reviewCount} results awaiting action</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Open complaint count</p>
            <p className="mt-2 text-sm text-slate-600">{complaintCount} departmental cases</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
