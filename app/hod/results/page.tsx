import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodResultsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const results = await prisma.result.findMany({
    where: { deletedAt: null },
    include: { registration: { include: { student: true, course: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-8">
      <Card title="Department result reviews" description="Review submitted student results and approve or reject them with comments.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/complaints">
            <Button variant="secondary">View complaints</Button>
          </Link>
          <Link href="/hod/reports">
            <Button variant="secondary">Generate reports</Button>
          </Link>
        </div>

        <div className="space-y-3">
          {results.length > 0 ? (
            results.map((result) => (
              <div key={result.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{result.registration?.student?.name ?? "Student"}</p>
                    <p className="mt-1 text-sm text-slate-600">{result.registration?.course?.title ?? "Course"}</p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <p>Status: {result.status}</p>
                    <p>Grade: {result.grade}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-600">No result submissions are waiting for your review.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
