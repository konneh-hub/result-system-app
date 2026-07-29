"use client";

import React from "react";
import {
  Box,
  Stack,
  Typography,
  Breadcrumbs,
  Button,
  SvgIcon,
  SvgIconProps,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import Link from "next/link";
import { ChevronRight } from "@mui/icons-material";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageAction {
  label: string;
  icon?: React.ReactElement<SvgIconProps>;
  onClick?: () => void;
  href?: string;
  variant?: "contained" | "outlined" | "text";
  color?: "primary" | "secondary" | "success" | "error" | "warning" | "info";
  disabled?: boolean;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  icon?: React.ReactElement<SvgIconProps>;
  actions?: PageAction[];
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  icon,
  actions,
  className,
}: PageHeaderProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Box
      className={className}
      sx={{
        mb: 4,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs separator={<ChevronRight sx={{ fontSize: 20 }} />}>
          {breadcrumbs.map((crumb, index) => (
            <Box key={index}>
              {crumb.href ? (
                <Link href={crumb.href} passHref legacyBehavior>
                  <Box
                    component="a"
                    sx={{
                      textDecoration: "none",
                      color: "primary.main",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      cursor: "pointer",
                      "&:hover": {
                        textDecoration: "underline",
                      },
                    }}
                  >
                    {crumb.label}
                  </Box>
                </Link>
              ) : (
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                  }}
                >
                  {crumb.label}
                </Typography>
              )}
            </Box>
          ))}
        </Breadcrumbs>
      )}

      {/* Header Content */}
      <Stack
        direction={isMobile ? "column" : "row"}
        spacing={2}
        sx={{
          alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: isMobile ? 2 : 3,
        }}
      >
        {/* Title Section */}
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            {icon && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: "primary.light",
                  color: "primary.main",
                }}
              >
                {React.cloneElement(icon, { sx: { fontSize: 24 } })}
              </Box>
            )}
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                fontSize: isMobile ? "1.5rem" : "2rem",
              }}
            >
              {title}
            </Typography>
          </Stack>
          {subtitle && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ ml: icon ? 6 : 0 }}
            >
              {subtitle}
            </Typography>
          )}
        </Stack>

        {/* Actions */}
        {actions && actions.length > 0 && (
          <Stack
            direction={isMobile ? "column" : "row"}
            spacing={1}
            sx={{
              width: isMobile ? "100%" : "auto",
              "& button": {
                width: isMobile ? "100%" : "auto",
              },
            }}
          >
            {actions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant || "contained"}
                color={action.color || "primary"}
                onClick={action.onClick}
                href={action.href}
                disabled={action.disabled}
                startIcon={action.icon}
                LinkComponent={action.href ? Link : undefined}
              >
                {action.label}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

export default PageHeader;
