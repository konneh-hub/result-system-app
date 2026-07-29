import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "allocations");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const allocations = await prisma.courseAllocation.findMany({
    include: {
      course: true,
      instructor: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(allocations);
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "allocations");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const courseId = typeof body?.courseId === "string" ? body.courseId : "";
  const instructorId = typeof body?.instructorId === "string" ? body.instructorId : "";

  if (!courseId || !instructorId) {
    return new NextResponse("courseId and instructorId are required.", { status: 400 });
  }

  const allocation = await prisma.courseAllocation.create({
    data: {
      course: { connect: { id: courseId } },
      instructor: { connect: { id: instructorId } },
    },
    include: {
      course: true,
      instructor: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(allocation);
}
