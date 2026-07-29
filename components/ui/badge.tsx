import { type PropsWithChildren, type HTMLAttributes } from "react";
import { cn } from "@/lib/helpers/utils";

interface BadgeProps extends PropsWithChildren<HTMLAttributes<HTMLSpanElement>> {
  variant?: "default" | "ghost";
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.24em]",
        variant === "default" && "bg-[#c9a227] text-[#0f172a]",
        variant === "ghost" && "bg-[#0f2a4a] text-[#f8fafc]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
