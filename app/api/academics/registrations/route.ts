import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "registrations");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const registrations = await prisma.registration.findMany({
    include: {
      student: { select: { id: true, name: true, email: true } },
      course: true,
      result: true,
    },
  });

  return NextResponse.json(registrations);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "registrations");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const studentId = typeof body?.studentId === "string" ? body.studentId : "";
  const courseId = typeof body?.courseId === "string" ? body.courseId : "";

  if (!studentId || !courseId) {
    return new NextResponse("studentId and courseId are required.", { status: 400 });
  }

  const registration = await prisma.registration.create({
    data: {
      student: { connect: { id: studentId } },
      course: { connect: { id: courseId } },
    },
    include: {
      student: { select: { id: true, name: true, email: true } },
      course: true,
    },
  });

  return NextResponse.json(registration);
}
