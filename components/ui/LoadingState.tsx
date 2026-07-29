"use client";

import React from "react";
import {
  Box,
  Skeleton,
  Stack,
  Grid,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
} from "@mui/material";

export function CardSkeleton() {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between">
            <Box sx={{ flex: 1 }}>
              <Skeleton width="60%" height={24} sx={{ mb: 1 }} />
              <Skeleton width="40%" height={32} />
            </Box>
            <Skeleton variant="circular" width={48} height={48} />
          </Stack>
          <Skeleton width="80%" height={16} />
          <Skeleton width="100%" height={16} />
        </Stack>
      </CardContent>
    </Card>
  );
}

export function DashboardSkeleton() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const columns = isMobile ? 1 : isTablet ? 2 : 4;

  return (
    <Grid container spacing={3}>
      {Array.from({ length: 8 }).map((_, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <CardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
}

export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Stack spacing={2}>
      {Array.from({ length: rows }).map((_, index) => (
        <Box
          key={index}
          sx={{
            display: "flex",
            gap: 2,
            p: 2,
            bgcolor: "background.paper",
            borderRadius: 1,
          }}
        >
          <Skeleton variant="circular" width={40} height={40} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width="80%" height={16} sx={{ mb: 1 }} />
            <Skeleton width="60%" height={16} />
          </Box>
          <Skeleton width="20%" height={16} />
        </Box>
      ))}
    </Stack>
  );
}

export function FormSkeleton() {
  return (
    <Stack spacing={2}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Box key={index}>
          <Skeleton width="30%" height={20} sx={{ mb: 1 }} />
          <Skeleton variant="rounded" width="100%" height={48} />
        </Box>
      ))}
      <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
        <Skeleton variant="rounded" width="30%" height={48} />
        <Skeleton variant="rounded" width="30%" height={48} />
      </Stack>
    </Stack>
  );
}

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
}

export function LoadingOverlay({ isLoading, children }: LoadingOverlayProps) {
  return (
    <Box sx={{ position: "relative" }}>
      {isLoading && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "rgba(255, 255, 255, 0.7)",
            zIndex: 1,
            backdropFilter: "blur(4px)",
            borderRadius: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                border: "4px solid",
                borderColor: "primary.light",
                borderTopColor: "primary.main",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                "@keyframes spin": {
                  "0%": { transform: "rotate(0deg)" },
                  "100%": { transform: "rotate(360deg)" },
                },
              }}
            />
          </Box>
        </Box>
      )}
      {children}
    </Box>
  );
}

export default {
  CardSkeleton,
  DashboardSkeleton,
  TableSkeleton,
  FormSkeleton,
  LoadingOverlay,
};
