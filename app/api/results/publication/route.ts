import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { resultPublicationSchema } from "@/validation/results/result";

export async function GET() {
  try {
    await requirePermission("publish", "results");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const results = await prisma.result.findMany({
    where: { status: "APPROVED" },
    include: {
      registration: { include: { student: true, course: true } },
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
      approvedBy: result.approvedBy
        ? {
            id: result.approvedBy.id,
            name: result.approvedBy.name,
            email: result.approvedBy.email,
          }
        : null,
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
    parsed = resultPublicationSchema.parse(body);
  } catch (error) {
    return new NextResponse(error instanceof Error ? error.message : "Invalid request data.", {
      status: 400,
    });
  }

  try {
    await requirePermission("publish", "results");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const existing = await prisma.result.findUnique({
    where: { id: parsed.resultId },
    include: { publications: true },
  });

  if (!existing) {
    return new NextResponse("Result not found.", { status: 404 });
  }

  if (existing.status !== "APPROVED") {
    return new NextResponse("Only approved results can be published.", { status: 409 });
  }

  if (existing.publications.length > 0) {
    return new NextResponse("Result has already been published.", { status: 409 });
  }

  const publication = await prisma.resultPublication.create({
    data: {
      result: { connect: { id: existing.id } },
      publishedBy: { connect: { id: userId } },
      version: parsed.version || undefined,
      notes: parsed.notes || undefined,
    },
  });

  await prisma.result.update({
    where: { id: existing.id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  return NextResponse.json({
    id: publication.id,
    resultId: publication.resultId,
    version: publication.version,
    notes: publication.notes,
    publishedAt: publication.publishedAt,
  });
}
