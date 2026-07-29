import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions/server";

export async function GET() {
  try {
    await requirePermission("read", "grading");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const gradingPolicies = await prisma.gradingPolicy.findMany({ include: { gradeBands: true } });
  return NextResponse.json(
    gradingPolicies.map((policy) => ({
      id: policy.id,
      name: policy.name,
      description: policy.description,
      isActive: policy.isActive,
      effectiveFrom: policy.effectiveFrom,
      effectiveTo: policy.effectiveTo,
      bands: policy.gradeBands.length,
    })),
  );
}

export async function POST(request: Request) {
  try {
    await requirePermission("create", "grading");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : undefined;

  if (!name) {
    return new NextResponse("Grading policy name is required.", { status: 400 });
  }

  const gradingPolicy = await prisma.gradingPolicy.create({
    data: {
      name,
      description,
      isActive: typeof body?.isActive === "boolean" ? body.isActive : true,
    },
  });

  return NextResponse.json(gradingPolicy);
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("update", "grading");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const description = typeof body?.description === "string" ? body.description.trim() : undefined;
  const isActive = typeof body?.isActive === "boolean" ? body.isActive : undefined;
  const effectiveFrom = typeof body?.effectiveFrom === "string" ? new Date(body.effectiveFrom) : undefined;
  const effectiveTo = typeof body?.effectiveTo === "string" ? new Date(body.effectiveTo) : undefined;

  if (!id) {
    return new NextResponse("Grading policy ID is required.", { status: 400 });
  }

  try {
    const gradingPolicy = await prisma.gradingPolicy.update({
      where: { id },
      data: {
        name,
        description,
        isActive,
        effectiveFrom,
        effectiveTo,
      },
    });

    return NextResponse.json(gradingPolicy);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to update grading policy.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requirePermission("delete", "grading");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new NextResponse("Grading policy ID is required.", { status: 400 });
  }

  try {
    const deleted = await prisma.gradingPolicy.delete({ where: { id } });
    return NextResponse.json(deleted);
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : "Unable to delete grading policy.",
      { status: error instanceof Error ? 400 : 500 },
    );
  }
}
