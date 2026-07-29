import { type NextRequest, NextResponse } from "next/server";
import { isRoleAllowedForPath } from "@/lib/permissions/role-config";

const publicPaths = ["/", "/login", "/forgot-password", "/reset-password"];
const publicApiPrefixes = ["/api/auth", "/api/hod"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicPath = publicPaths.includes(pathname) || publicApiPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isPublicPath) {
    return NextResponse.next();
  }

  const jwtModule = (await import("next-auth/jwt")) as any;
  const token = await jwtModule.getToken({ req: request, secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = typeof token.role === "string" ? token.role : undefined;
  if (!isRoleAllowedForPath(role, pathname)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/settings/:path*",
    "/administration/:path*",
    "/academics/:path*",
    "/results/:path*",
    "/reports/:path*",
    "/api/:path*",
  ],
};
