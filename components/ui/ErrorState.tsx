"use client";

import React from "react";
import {
  Box,
  Stack,
  Typography,
  Button,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Error as ErrorIcon } from "@mui/icons-material";
import Link from "next/link";

interface ErrorStateProps {
  statusCode?: number;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onActionClick?: () => void;
  className?: string;
}

export function ErrorState({
  statusCode,
  title,
  description,
  actionLabel = "Go Home",
  actionHref = "/dashboard",
  onActionClick,
  className,
}: ErrorStateProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Box
      className={className}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        p: isMobile ? 2 : 4,
        bgcolor: "background.default",
      }}
    >
      <Stack
        spacing={3}
        alignItems="center"
        textAlign="center"
        sx={{
          maxWidth: 600,
        }}
      >
        {/* Status Code */}
        {statusCode && (
          <Typography
            variant="h1"
            sx={{
              fontSize: isMobile ? "4rem" : "6rem",
              fontWeight: 900,
              background: "linear-gradient(135deg, #0B2A5B 0%, #D4A017 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              lineHeight: 1,
            }}
          >
            {statusCode}
          </Typography>
        )}

        {/* Icon */}
        <Box
          sx={{
            width: isMobile ? 100 : 140,
            height: isMobile ? 100 : 140,
            borderRadius: "50%",
            bgcolor: "error.light",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "error.main",
          }}
        >
          <ErrorIcon sx={{ fontSize: isMobile ? 60 : 80 }} />
        </Box>

        {/* Title */}
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            fontSize: isMobile ? "1.5rem" : "2rem",
          }}
        >
          {title}
        </Typography>

        {/* Description */}
        {description && (
          <Typography variant="body1" color="text.secondary">
            {description}
          </Typography>
        )}

        {/* Action Button */}
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={onActionClick}
          href={actionHref}
          LinkComponent={actionHref ? Link : undefined}
          sx={{ mt: 2 }}
        >
          {actionLabel}
        </Button>
      </Stack>
    </Box>
  );
}

export default ErrorState;
