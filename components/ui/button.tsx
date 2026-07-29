import { Button as MuiButton, type ButtonProps as MuiButtonProps } from "@mui/material";
import { type PropsWithChildren } from "react";
import { cn } from "@/lib/helpers/utils";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends PropsWithChildren<Omit<MuiButtonProps, "variant">> {
  variant?: Variant;
}

export function Button({ className, variant = "primary", children, ...props }: ButtonProps) {
  const muiVariant = variant === "secondary" ? "outlined" : variant === "ghost" ? "text" : "contained";

  return (
    <MuiButton
      className={cn("rounded-xl px-4 py-2 text-sm font-semibold shadow-none", className)}
      variant={muiVariant}
      disableElevation
      sx={{
        borderRadius: 2.5,
        textTransform: "none",
        px: 2.25,
        py: 1.1,
        fontWeight: 600,
        bgcolor: muiVariant === "contained" ? "#0f2a4a" : "transparent",
        color: muiVariant === "contained" ? "#f8fafc" : "#0f2a4a",
        borderColor: muiVariant === "outlined" ? "#d9e2ee" : undefined,
        boxShadow: "none",
        ...(muiVariant === "contained"
          ? {
              "&:hover": { bgcolor: "#163a63", boxShadow: "none" },
            }
          : muiVariant === "outlined"
            ? {
                bgcolor: "#f8fafc",
                "&:hover": { bgcolor: "#eef3f8", borderColor: "#cbd5e1" },
              }
            : {
                bgcolor: "transparent",
                "&:hover": { bgcolor: "#eef3f8" },
              }),
      }}
      {...props}
    >
      {children}
    </MuiButton>
  );
}
