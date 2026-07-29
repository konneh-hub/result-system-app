import { Paper, Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";
import { cn } from "@/lib/helpers/utils";

interface WidgetProps {
  title: string;
  value: string;
  delta?: string;
  description?: string;
  icon?: ReactNode;
  className?: string;
}

export function Widget({ title, value, delta, description, icon, className }: WidgetProps) {
  return (
    <Paper elevation={0} className={cn("rounded-[24px] border border-slate-200 bg-white p-6", className)} sx={{ borderRadius: 4, border: "1px solid #e2e8f0", p: 3, bgcolor: "#fff" }}>
      <Stack direction="row" justifyContent="space-between" spacing={2}>
        <div>
          <Typography variant="overline" sx={{ color: "#0f2a4a", fontWeight: 700, letterSpacing: "0.24em" }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ color: "#0f2a4a", fontWeight: 700, mt: 1 }}>
            {value}
          </Typography>
        </div>
        {icon ? <div className="rounded-3xl bg-[#0f2a4a] p-3 text-[#c9a227]">{icon}</div> : null}
      </Stack>
      {delta ? <Typography variant="body2" sx={{ color: "#b45309", mt: 2, fontWeight: 600 }}>{delta}</Typography> : null}
      {description ? <Typography variant="body2" sx={{ color: "#64748b", mt: 1.5 }}>{description}</Typography> : null}
    </Paper>
  );
}
