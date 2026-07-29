import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodCoursesPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const courses = await prisma.course.findMany({
    where: { deletedAt: null },
    include: { programme: true, semester: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-8">
      <Card title="Department courses" description="Review the available department courses and related academic structure.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/allocations">
            <Button variant="primary">Manage allocations</Button>
          </Link>
          <Link href="/hod/results">
            <Button variant="secondary">Review results</Button>
          </Link>
        </div>

        <div className="space-y-3">
          {courses.length > 0 ? (
            courses.map((course) => (
              <div key={course.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{course.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{course.code} · {course.creditUnits} credit units</p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <p>{course.programme?.name ?? "Programme"}</p>
                    <p>{course.semester?.name ?? "Semester"}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-600">No departmental courses are available yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
