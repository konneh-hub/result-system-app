"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState("/dashboard");

  useEffect(() => {
    const urlCallback = new URL(window.location.href).searchParams.get("callbackUrl") ?? "/dashboard";
    setCallbackUrl(urlCallback);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setIsSubmitting(false);

    if (result?.error) {
      setError("Invalid email or password. If the account is locked, use the reset link to regain access.");
      return;
    }

    window.location.assign(callbackUrl.startsWith("/") ? callbackUrl : "/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-[#0f172a]">
      <div className="w-full max-w-md rounded-2xl border border-[#d9e2ee] bg-white p-8 shadow-2xl shadow-slate-200/70">
        <div className="mb-8 space-y-2">
          <p className="text-sm uppercase tracking-[0.35em] text-[#0f2a4a]">SLUGHUB</p>
          <h1 className="text-3xl font-semibold text-[#0f2a4a]">Sign in to continue</h1>
          <p className="text-sm text-slate-600">Use your university credentials to access your workspace.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p> : null}
          <label className="block space-y-2 text-sm">
            <span className="text-slate-700">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none ring-0 transition focus:border-[#c9a227]"
              placeholder="admin@slughub.edu"
            />
          </label>

          <label className="block space-y-2 text-sm">
            <span className="text-slate-700">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none ring-0 transition focus:border-[#c9a227]"
              placeholder="Enter your password"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0f2a4a] px-4 py-2.5 font-medium text-white transition hover:bg-[#163a63] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
          <Link href="/forgot-password" className="text-[#0f2a4a] hover:text-[#c9a227]">
            Forgot password?
          </Link>
        </div>
      </div>
    </main>
  );
}
