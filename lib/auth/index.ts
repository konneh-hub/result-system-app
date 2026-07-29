import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { compare, hash } from "bcryptjs";
import { randomBytes, createHash } from "crypto";
import NextAuth, { getServerSession } from "next-auth/next";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

const authSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "development-secret";
const resetBaseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";

const normalizeEmail = (value: string) => value.trim().toLowerCase();

type AuthUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

type AuthJwt = {
  sub?: string;
  role?: string | null;
  [key: string]: unknown;
};

type AuthSession = {
  user?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string | null;
  };
  expires: string;
};

const createTokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

async function resolveUserRole(userId?: string | null) {
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: { select: { name: true } } },
  });

  return user?.role?.name ?? null;
}

export const authConfig = {
  secret: authSecret,
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: "University Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials: Record<string, string> | undefined) => {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        const email = normalizeEmail(credentials.email);
        const user = await prisma.user.findUnique({
          where: { email },
          include: { role: true },
        });

        if (!user || !user.password) {
          return null;
        }

        const lockActive = Boolean(user.lockedUntil && user.lockedUntil > new Date());
        if (lockActive) {
          return null;
        }

        const isValid = await compare(credentials.password, user.password);
        if (!isValid) {
          const nextAttempts = (user.failedLoginAttempts ?? 0) + 1;
          const lockUntil = nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: nextAttempts,
              lockedUntil: lockUntil,
            },
          });

          return null;
        }

        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        });

        return {
          id: user.id,
          name: user.name ?? user.email ?? "User",
          email: user.email,
          role: user.role?.name ?? null,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }: { token: { sub?: string; role?: string | null; [key: string]: unknown }; user?: AuthUser }) {
      const authToken = token as AuthJwt;
      const authUser = user as AuthUser | undefined;

      if (authUser) {
        authToken.sub = authUser.id;
        authToken.role = authUser.role;
      }

      if (authToken.sub) {
        const latestRole = await resolveUserRole(authToken.sub);
        if (latestRole) {
          authToken.role = latestRole;
        }
      }

      return authToken;
    },
    async session({ session, token }: { session: AuthSession; token: { sub?: string; role?: string | null; [key: string]: unknown } }) {
      const authSession = session as AuthSession;
      const authToken = token as AuthJwt;
      const latestRole = typeof authToken.role === "string" ? authToken.role : null;

      if (authSession.user) {
        authSession.user.id = authToken.sub as string | undefined;
        authSession.user.role = latestRole ?? undefined;
      }

      return authSession;
    },
  },
};

export const authHandler = NextAuth(authConfig);
export async function auth() {
  return getServerSession(authConfig);
}

export async function forgotPassword(email: string) {
  const normalizedEmail = normalizeEmail(email);

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    return {
      success: true,
      message: "If the account exists, a password reset link has been prepared.",
    };
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: createTokenHash(token),
      passwordResetExpires: expiresAt,
    },
  });

  const resetUrl = new URL("/reset-password", resetBaseUrl);
  resetUrl.searchParams.set("token", token);

  return {
    success: true,
    message: "A password reset link has been prepared for this account.",
    resetUrl: resetUrl.toString(),
  };
}

export async function resetPassword(token: string, password: string) {
  if (!token || !password || password.length < 8) {
    throw new Error("A valid reset token and a password with at least 8 characters are required.");
  }

  const hashedToken = createTokenHash(token);
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new Error("The reset token is invalid or has expired.");
  }

  const hashedPassword = await hash(password, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  return { success: true, message: "Your password has been reset successfully." };
}
