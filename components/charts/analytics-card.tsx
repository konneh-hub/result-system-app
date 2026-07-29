import { type ReactNode } from "react";

export function AnalyticsCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border p-4 bg-white shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}
