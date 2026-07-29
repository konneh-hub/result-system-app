import { type ReactNode } from "react";

export function ConfirmDialog({ title, message }: { title: string; message: string }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
      <div className="rounded-xl bg-white p-6 shadow-xl">
        <h3 className="mb-2 text-lg font-semibold">{title}</h3>
        <p className="text-sm text-slate-600">{message}</p>
      </div>
    </div>
  );
}
