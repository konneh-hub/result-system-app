import { type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface AdminPageShellProps {
  title: string;
  description: string;
  badge?: string;
  children: ReactNode;
}

export function AdminPageShell({ title, description, badge, children }: AdminPageShellProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-[#0f2a4a]">{title}</h1>
              {badge ? <Badge>{badge}</Badge> : null}
            </div>
            <p className="max-w-2xl text-sm text-slate-600">{description}</p>
          </div>
        </div>
      </section>

      {children}
    </div>
  );
}
