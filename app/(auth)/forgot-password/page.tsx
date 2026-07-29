"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setResetUrl("");

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const result = await response.json();
    setMessage(result.message ?? "We could not process your request.");
    setResetUrl(result.resetUrl ?? "");
    setIsSubmitting(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-[#0f172a]">
      <div className="w-full max-w-md rounded-2xl border border-[#d9e2ee] bg-white p-8 shadow-2xl shadow-slate-200/70">
        <div className="mb-8 space-y-2">
          <p className="text-sm uppercase tracking-[0.35em] text-[#0f2a4a]">Password reset</p>
          <h1 className="text-3xl font-semibold text-[#0f2a4a]">Recover your account</h1>
          <p className="text-sm text-slate-600">Enter your email and we&apos;ll send a secure reset link.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {message ? <p className="rounded-lg border border-[#c9a227]/30 bg-[#fff7d6] px-3 py-2 text-sm text-[#8b6918]">{message}</p> : null}
          {resetUrl ? (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-3 text-sm text-amber-200">
              <p className="font-medium">Development reset link</p>
              <a href={resetUrl} className="mt-2 block break-all text-cyan-300 underline">
                {resetUrl}
              </a>
            </div>
          ) : null}
          <label className="block space-y-2 text-sm">
            <span className="text-slate-300">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none transition focus:border-cyan-500"
              placeholder="you@slughub.edu"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0f2a4a] px-4 py-2.5 font-medium text-white transition hover:bg-[#163a63] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Preparing reset..." : "Send reset link"}
          </button>
        </form>

        <div className="mt-6 text-sm text-slate-400">
          <Link href="/login" className="text-[#0f2a4a] hover:text-[#c9a227]">
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
