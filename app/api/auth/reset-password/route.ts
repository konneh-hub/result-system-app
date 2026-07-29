import { NextResponse } from "next/server";
import { resetPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";

  try {
    const result = await resetPassword(token, password);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unable to reset password.",
      },
      { status: 400 },
    );
  }
}
