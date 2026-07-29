import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/permissions/server";

const settings = [
  {
    id: "siteTitle",
    key: "siteTitle",
    value: "SLUGHUB",
    description: "Application title shown across the dashboard.",
  },
  {
    id: "supportEmail",
    key: "supportEmail",
    value: "support@slughub.edu",
    description: "Support contact email address.",
  },
];

export async function GET() {
  try {
    await requirePermission("read", "settings");
  } catch (err: any) {
    return new NextResponse(err.message ?? "Forbidden", { status: err.status ?? 403 });
  }

  return NextResponse.json(settings);
}
