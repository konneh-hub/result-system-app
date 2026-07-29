import { type ReactNode } from "react";

export function FormLayout({ children }: { children: ReactNode }) {
  return <form className="space-y-6">{children}</form>;
}
