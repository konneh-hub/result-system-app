import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { resultReviewSchema } from "@/validation/results/result";

export async function GET() {
  try {
    await requirePermission("review", "results");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const results = await prisma.result.findMany({
    where: { status: "DRAFT" },
    include: {
      registration: { include: { student: true, course: true } },
      submittedBy: true,
    },
  });

  return NextResponse.json(
    results.map((result) => ({
      id: result.id,
      registrationId: result.registrationId,
      student: {
        id: result.registration.student.id,
        name: result.registration.student.name,
        email: result.registration.student.email,
      },
      course: {
        id: result.registration.course.id,
        code: result.registration.course.code,
        title: result.registration.course.title,
      },
      caScore: result.caScore,
      examScore: result.examScore,
      totalScore: result.totalScore,
      grade: result.grade,
      gradePoint: result.gradePoint,
      submittedBy: result.submittedBy
        ? {
            id: result.submittedBy.id,
            name: result.submittedBy.name,
            email: result.submittedBy.email,
          }
        : null,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    })),
  );
}

export async function POST(request: Request) {
  const body = await request.json();
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  let parsed;
  try {
    parsed = resultReviewSchema.parse(body);
  } catch (error) {
    return new NextResponse(error instanceof Error ? error.message : "Invalid request data.", {
      status: 400,
    });
  }

  try {
    await requirePermission("review", "results");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const existing = await prisma.result.findUnique({
    where: { id: parsed.resultId },
    include: { registration: true },
  });

  if (!existing) {
    return new NextResponse("Result not found.", { status: 404 });
  }

  if (existing.status !== "DRAFT") {
    return new NextResponse("Only draft results can be reviewed.", { status: 409 });
  }

  const updated = await prisma.result.update({
    where: { id: parsed.resultId },
    data: {
      status: "REVIEWED",
      reviewedBy: { connect: { id: userId } },
      comments: parsed.comment
        ? {
            create: {
              author: { connect: { id: userId } },
              comment: parsed.comment,
            },
          }
        : undefined,
    },
    include: {
      registration: { include: { student: true, course: true } },
      reviewedBy: true,
    },
  });

  return NextResponse.json(updated);
}
