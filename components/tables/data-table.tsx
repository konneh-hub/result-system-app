import { type ReactNode } from "react";

export function DataTable({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-md border bg-white shadow-sm">{children}</div>;
}
