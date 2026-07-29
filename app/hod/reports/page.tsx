import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodReportsPage() {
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

  const reportCards = [
    { title: "Departmental summary", value: `${courseCount} courses` },
    { title: "Allocation coverage", value: `${allocationCount} assignments` },
    { title: "Pending reviews", value: `${reviewCount} results` },
    { title: "Active complaints", value: `${complaintCount} issues` },
  ];

  return (
    <div className="space-y-8">
      <Card title="Department reports" description="Generate and review department-level reports for faculty and review boards.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/performance">
            <Button variant="secondary">View performance</Button>
          </Link>
          <Link href="/hod/results">
            <Button variant="secondary">Review results</Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {reportCards.map((card) => (
            <div key={card.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">{card.title}</p>
              <p className="mt-2 text-sm text-slate-600">{card.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
