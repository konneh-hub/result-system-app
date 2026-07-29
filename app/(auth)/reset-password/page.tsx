"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const urlToken = new URL(window.location.href).searchParams.get("token") ?? "";
    setToken(urlToken);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json();
      setMessage(result.message ?? "Unable to reset password.");
      if (result.success) {
        setTimeout(() => router.replace("/login"), 1200);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-black/40">
        <div className="mb-8 space-y-2">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">Set a new password</p>
          <h1 className="text-3xl font-semibold">Choose a secure password</h1>
          <p className="text-sm text-slate-400">Use at least 8 characters for better account protection.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {message ? <p className="rounded-lg border border-[#c9a227]/30 bg-[#fff7d6] px-3 py-2 text-sm text-[#8b6918]">{message}</p> : null}
          <label className="block space-y-2 text-sm">
            <span className="text-slate-300">New password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none transition focus:border-cyan-500"
            />
          </label>

          <label className="block space-y-2 text-sm">
            <span className="text-slate-300">Confirm password</span>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none transition focus:border-cyan-500"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0f2a4a] px-4 py-2.5 font-medium text-white transition hover:bg-[#163a63] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Updating password..." : "Reset password"}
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
