import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function HodComplaintsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "HOD") {
    redirect("/dashboard");
  }

  const complaints = await prisma.resultComplaint.findMany({
    where: { deletedAt: null },
    include: { student: true, result: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-8">
      <Card title="Department complaints" description="Handle student appeals and departmental complaint cases.">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/hod/results">
            <Button variant="secondary">Review results</Button>
          </Link>
          <Link href="/hod/performance">
            <Button variant="secondary">View performance</Button>
          </Link>
        </div>

        <div className="space-y-3">
          {complaints.length > 0 ? (
            complaints.map((complaint) => (
              <div key={complaint.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{complaint.student?.name ?? "Student"}</p>
                    <p className="mt-1 text-sm text-slate-600">{complaint.description}</p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <p>Status: {complaint.status}</p>
                    <p>Created {complaint.createdAt.toLocaleDateString("en-US")}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-600">No complaints require action at the moment.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
