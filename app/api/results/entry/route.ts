import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { resultEntrySchema } from "@/validation/results/result";

function calculateGrade(totalScore: number) {
  if (totalScore >= 70) return { grade: "A", gradePoint: 5 };
  if (totalScore >= 60) return { grade: "B", gradePoint: 4 };
  if (totalScore >= 50) return { grade: "C", gradePoint: 3 };
  if (totalScore >= 45) return { grade: "D", gradePoint: 2 };
  if (totalScore >= 40) return { grade: "E", gradePoint: 1 };
  return { grade: "F", gradePoint: 0 };
}

export async function GET() {
  try {
    await requirePermission("read", "results");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const results = await prisma.result.findMany({
    include: {
      registration: { include: { student: true, course: true } },
      submittedBy: true,
      reviewedBy: true,
      approvedBy: true,
      publications: true,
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
      status: result.status,
      submittedBy: result.submittedBy
        ? {
            id: result.submittedBy.id,
            name: result.submittedBy.name,
            email: result.submittedBy.email,
          }
        : null,
      reviewedBy: result.reviewedBy
        ? {
            id: result.reviewedBy.id,
            name: result.reviewedBy.name,
            email: result.reviewedBy.email,
          }
        : null,
      approvedBy: result.approvedBy
        ? {
            id: result.approvedBy.id,
            name: result.approvedBy.name,
            email: result.approvedBy.email,
          }
        : null,
      publishedAt: result.publishedAt,
      publications: result.publications.map((publication) => ({
        id: publication.id,
        version: publication.version,
        notes: publication.notes,
        publishedAt: publication.publishedAt,
      })),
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
    parsed = resultEntrySchema.parse(body);
  } catch (error) {
    return new NextResponse(error instanceof Error ? error.message : "Invalid request data.", {
      status: 400,
    });
  }

  const registration = await prisma.registration.findUnique({
    where: { id: parsed.registrationId },
    include: { result: true },
  });

  if (!registration) {
    return new NextResponse("Registration not found.", { status: 404 });
  }

  const { grade, gradePoint } = calculateGrade(parsed.caScore + parsed.examScore);
  const resultData = {
    caScore: parsed.caScore,
    examScore: parsed.examScore,
    totalScore: parsed.caScore + parsed.examScore,
    grade,
    gradePoint,
    status: "DRAFT",
    submittedBy: { connect: { id: userId } },
  };

  try {
    if (registration.result) {
      await requirePermission("update", "results");

      if (["APPROVED", "PUBLISHED"].includes(registration.result.status)) {
        return new NextResponse("Approved or published results cannot be updated.", { status: 409 });
      }

      const result = await prisma.result.update({
        where: { id: registration.result.id },
        data: resultData,
        include: {
          registration: { include: { student: true, course: true } },
          submittedBy: true,
        },
      });

      return NextResponse.json(result);
    }

    await requirePermission("create", "results");

    const result = await prisma.result.create({
      data: {
        registration: { connect: { id: registration.id } },
        ...resultData,
      },
      include: {
        registration: { include: { student: true, course: true } },
        submittedBy: true,
      },
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return new NextResponse(err.message ?? "Unable to submit result entry.", {
      status: err.status ?? 500,
    });
  }
}
