import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";
import { courseSchema } from "@/validation/academics/course";

export async function GET() {
  try {
    await requirePermission("read", "courses");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const courses = await prisma.course.findMany({
    include: {
      programme: true,
      semester: true,
    },
  });

  return NextResponse.json(courses);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "courses");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();

  try {
    const parsed = courseSchema.parse(body);
    const course = await prisma.course.create({
      data: {
        code: parsed.code,
        title: parsed.title,
        creditUnits: parsed.creditUnits,
        programme: { connect: { id: parsed.programmeId } },
        semester: { connect: { id: parsed.semesterId } },
      },
      include: {
        programme: true,
        semester: true,
      },
    });

    return NextResponse.json(course);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to create course.",
      { status: 400 },
    );
  }
}
