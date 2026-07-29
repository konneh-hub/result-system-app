"use client";

import React from "react";
import {
  Box,
  Stack,
  Typography,
  Button,
  SvgIcon,
  SvgIconProps,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Inbox as InboxIcon } from "@mui/icons-material";

interface EmptyStateProps {
  icon?: React.ReactElement<SvgIconProps>;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactElement<SvgIconProps>;
  };
  className?: string;
}

export function EmptyState({
  icon = <InboxIcon />,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Box
      className={className}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 300,
        p: isMobile ? 2 : 4,
      }}
    >
      <Stack
        spacing={2}
        alignItems="center"
        textAlign="center"
        sx={{
          maxWidth: 400,
        }}
      >
        {/* Icon */}
        <Box
          sx={{
            width: isMobile ? 80 : 120,
            height: isMobile ? 80 : 120,
            borderRadius: "50%",
            bgcolor: "primary.light",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "primary.main",
            fontSize: isMobile ? 40 : 60,
          }}
        >
          {React.cloneElement(icon, {
            sx: { fontSize: isMobile ? 40 : 60 },
          })}
        </Box>

        {/* Title */}
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            fontSize: isMobile ? "1.25rem" : "1.5rem",
          }}
        >
          {title}
        </Typography>

        {/* Description */}
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}

        {/* Action Button */}
        {action && (
          <Button
            variant="contained"
            color="primary"
            onClick={action.onClick}
            startIcon={action.icon}
            sx={{ mt: 1 }}
          >
            {action.label}
          </Button>
        )}
      </Stack>
    </Box>
  );
}

export default EmptyState;
