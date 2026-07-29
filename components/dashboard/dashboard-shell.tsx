import { type ReactNode } from "react";

export function DashboardShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-gray-50 text-slate-900">{children}</div>;
}
