import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getPermissionsForRoleName } from "@/lib/permissions/server";

export async function GET() {
  const session = await auth();
  const roleName = session?.user?.role as string | undefined;

  if (!roleName) {
    return NextResponse.json({ permissions: [] });
  }

  const permissions = await getPermissionsForRoleName(roleName);

  return NextResponse.json({ permissions });
}
