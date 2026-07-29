import React from 'react';
import {
  Card as MuiCard,
  CardContent,
  CardHeader,
  Stack,
  Typography,
  Box,
  LinearProgress,
  SvgIcon,
  SvgIconProps,
} from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactElement<SvgIconProps>;
  subtitle?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label?: string;
  };
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  icon,
  subtitle,
  trend,
  color = 'primary',
  onClick,
}: StatCardProps) {
  const colorMap = {
    primary: { bg: 'primary.light', text: 'primary.main' },
    secondary: { bg: '#FFF9E6', text: 'secondary.main' },
    success: { bg: '#E8F5E9', text: 'success.main' },
    warning: { bg: '#FFF3E0', text: 'warning.main' },
    error: { bg: '#FFEBEE', text: 'error.main' },
    info: { bg: '#E3F2FD', text: 'info.main' },
  };

  const colors = colorMap[color];

  return (
    <MuiCard
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        '&:hover': onClick ? {
          transform: 'translateY(-8px)',
          boxShadow: 4,
        } : {},
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          {/* Header with Icon and Title */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
          >
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {title}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {value}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: colors.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.text,
              }}
            >
              {React.cloneElement(icon, { sx: { fontSize: 28 } })}
            </Box>
          </Stack>

          {/* Trend */}
          {trend && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              {trend.direction === 'up' ? (
                <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
              ) : (
                <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />
              )}
              <Typography
                variant="caption"
                sx={{
                  color: trend.direction === 'up' ? 'success.main' : 'error.main',
                  fontWeight: 600,
                }}
              >
                {Math.abs(trend.value)}% {trend.label || 'from last month'}
              </Typography>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </MuiCard>
  );
}

export default StatCard;
