import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodAllocationsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const allocations = await prisma.courseAllocation.findMany({
    where: { deletedAt: null },
    include: { course: true, instructor: true },
    orderBy: { assignedAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-8">
      <Card title="Course allocations" description="Assign and reassign lecturers to department courses.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/courses">
            <Button variant="secondary">View courses</Button>
          </Link>
          <Link href="/hod/results">
            <Button variant="secondary">Review results</Button>
          </Link>
        </div>

        <div className="space-y-3">
          {allocations.length > 0 ? (
            allocations.map((allocation) => (
              <div key={allocation.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{allocation.course?.title ?? "Course"}</p>
                    <p className="mt-1 text-sm text-slate-600">{allocation.course?.code ?? "Code"}</p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <p>{allocation.instructor?.name ?? allocation.instructor?.email ?? "Instructor"}</p>
                    <p>Assigned {allocation.assignedAt.toLocaleDateString("en-US")}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-600">No course allocations are recorded yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
