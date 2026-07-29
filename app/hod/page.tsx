import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Widget } from "@/components/ui/widget";

export default async function HodPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const [courseCount, allocationCount, pendingReviewCount, complaintCount, carryoverCount] = await Promise.all([
    prisma.course.count({ where: { deletedAt: null } }),
    prisma.courseAllocation.count({ where: { deletedAt: null } }),
    prisma.result.count({ where: { status: "DRAFT", deletedAt: null } }),
    prisma.resultComplaint.count({ where: { deletedAt: null } }),
    prisma.result.count({ where: { grade: { in: ["F", "FAIL"] }, deletedAt: null } }),
  ]);

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-[#0f2a4a]">Head of Department module</p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-[#0f2a4a]">Department operations for {session.user.name ?? "your department"}</h1>
              <Badge variant="ghost">HoD</Badge>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">You can manage departmental allocations, review student results, resolve complaints, and generate reports without crossing into system administration.</p>
          </div>

          <div className="rounded-3xl bg-[#eef3f8] px-4 py-3 text-sm text-slate-700">
            <p className="font-semibold text-[#0f2a4a]">Current date</p>
            <p className="mt-2">{currentDate}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Widget title="Department courses" value={courseCount.toLocaleString()} description="Courses in the current department structure." />
            <Widget title="Course allocations" value={allocationCount.toLocaleString()} description="Lecturers assigned to department courses." />
            <Widget title="Pending result reviews" value={pendingReviewCount.toLocaleString()} description="Results awaiting your review." />
            <Widget title="Open complaints" value={complaintCount.toLocaleString()} description="Complaints requiring departmental action." />
          </div>

          <Card title="Department performance" description="A focused view of the department's current workflow and academic follow-up.">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Carryover cases</p>
                <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">{carryoverCount.toLocaleString()}</p>
                <p className="mt-2 text-sm text-slate-600">Results needing follow-up review in department workflows.</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-[#0f2a4a]">Departmental reporting</p>
                <p className="mt-3 text-3xl font-semibold text-[#0f2a4a]">Ready</p>
                <p className="mt-2 text-sm text-slate-600">Generate faculty-ready summaries for review meetings.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Department actions" description="Department-only workflows available to the HoD.">
            <div className="grid gap-3">
              <Button className="w-full" variant="primary">Assign lecturers to courses</Button>
              <Button className="w-full" variant="secondary">Reassign lecturers</Button>
              <Button className="w-full" variant="secondary">Manage course allocations</Button>
              <Button className="w-full" variant="secondary">Review submitted results</Button>
              <Button className="w-full" variant="secondary">Approve or reject results</Button>
              <Button className="w-full" variant="secondary">Monitor departmental performance</Button>
              <Button className="w-full" variant="secondary">Review carryover cases</Button>
              <Button className="w-full" variant="secondary">Manage complaints</Button>
              <Button className="w-full" variant="secondary">Generate reports</Button>
            </div>
          </Card>

          <Card title="Boundaries" description="The HoD workspace stays within department operations and avoids system-wide administration.">
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="list-disc pl-4">No user creation or role administration.</li>
              <li className="list-disc pl-4">No grading system configuration.</li>
              <li className="list-disc pl-4">No result publication or transcript generation.</li>
              <li className="list-disc pl-4">No access to other departments.</li>
            </ul>
          </Card>
        </div>
      </section>
    </div>
  );
}
