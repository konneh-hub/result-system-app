import { Paper, Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";

interface CardProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

export function Card({ title, description, children }: CardProps) {
  return (
    <Paper elevation={0} sx={{ borderRadius: 4, border: "1px solid #e2e8f0", p: 3, bgcolor: "#fff" }}>
      <Stack spacing={1}>
        {title ? (
          <Typography variant="h6" sx={{ color: "#0f2a4a", fontWeight: 700 }}>
            {title}
          </Typography>
        ) : null}
        {description ? (
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            {description}
          </Typography>
        ) : null}
      </Stack>
      <div className="mt-4">{children}</div>
    </Paper>
  );
}
