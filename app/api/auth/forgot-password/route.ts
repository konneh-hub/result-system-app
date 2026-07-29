import { NextResponse } from "next/server";
import { forgotPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const email = typeof body?.email === "string" ? body.email : "";

  const result = await forgotPassword(email);
  return NextResponse.json(result);
}
