"use client";

import {
  AppBar,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
  Badge as MuiBadge,
  Divider,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle as ProfileIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { getRoleMetadata } from "@/lib/permissions/role-config";

interface TopbarProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

const notifications = [
  {
    id: "1",
    title: "New grade entered",
    description: "A lecturer submitted results for CSC 101.",
    time: "2m ago",
  },
  {
    id: "2",
    title: "System alert",
    description: "Database backup completed successfully.",
    time: "45m ago",
  },
  {
    id: "3",
    title: "Permission updated",
    description: "Your role now includes review access.",
    time: "1h ago",
  },
];

export function Topbar({ onMenuClick, sidebarOpen }: TopbarProps) {
  const { data: session } = useSession();
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);
  const user = session?.user as { name?: string | null; email?: string | null; role?: string | null } | undefined;
  const roleMeta = getRoleMetadata(user?.role);

  const handleNotificationOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleProfileOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleProfileClose = () => {
    setProfileAnchor(null);
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.default",
        color: "text.primary",
        borderBottom: "1px solid",
        borderBottomColor: "divider",
        backdropFilter: "blur(8px)",
      }}
    >
      <Toolbar
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          py: 1.5,
          justifyContent: "space-between",
        }}
      >
        {/* Left Section - Title & Menu */}
        <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1 }}>
          <IconButton
            onClick={onMenuClick}
            size="small"
            sx={{
              display: { xs: "flex", md: "none" },
              color: "primary.main",
            }}
          >
            <MenuIcon />
          </IconButton>

          <Box>
            <Typography
              variant="overline"
              sx={{
                color: "primary.main",
                fontWeight: 700,
                letterSpacing: "0.5px",
              }}
            >
              {roleMeta.label}
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "flex-start", sm: "center" }}
              sx={{ mt: 0.5 }}
            >
              <Typography
                variant="h5"
                sx={{
                  color: "text.primary",
                  fontWeight: 700,
                }}
              >
                {roleMeta.pageTitle}
              </Typography>
              <Chip
                label={`${user?.role ?? "Unknown"}`}
                size="small"
                sx={{
                  bgcolor: "primary.light",
                  color: "white",
                  fontWeight: 500,
                  height: 28,
                }}
              />
            </Stack>
          </Box>
        </Stack>

        {/* Right Section - Actions */}
        <Stack direction="row" spacing={1} alignItems="center">
          {/* Notifications */}
          <IconButton
            onClick={handleNotificationOpen}
            size="small"
            sx={{
              color: "text.primary",
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
          >
            <MuiBadge badgeContent={3} color="error">
              <NotificationsIcon />
            </MuiBadge>
          </IconButton>

          {/* Profile */}
          <IconButton
            onClick={handleProfileOpen}
            size="small"
            sx={{
              p: 0.5,
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
          >
            <Avatar
              name={user?.name ?? user?.email ?? "User"}
              sx={{ width: 36, height: 36, fontSize: "0.875rem" }}
            />
          </IconButton>

          {/* Notifications Menu */}
          <Menu
            anchorEl={notificationAnchor}
            open={Boolean(notificationAnchor)}
            onClose={handleNotificationClose}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            PaperProps={{
              sx: {
                width: 360,
                maxHeight: 400,
                mt: 1,
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5, bgcolor: "background.paper" }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Notifications
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                You have {notifications.length} unread notifications
              </Typography>
            </Box>
            <Divider />
            {notifications.map((notification, idx) => (
              <Box key={notification.id}>
                <MenuItem
                  sx={{
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 0.5,
                    py: 1.5,
                    px: 2,
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {notification.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    {notification.description}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "secondary.main",
                      fontWeight: 500,
                    }}
                  >
                    {notification.time}
                  </Typography>
                </MenuItem>
                {idx < notifications.length - 1 && <Divider />}
              </Box>
            ))}
          </Menu>

          {/* Profile Menu */}
          <Menu
            anchorEl={profileAnchor}
            open={Boolean(profileAnchor)}
            onClose={handleProfileClose}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            PaperProps={{
              sx: {
                width: 240,
                mt: 1,
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5, bgcolor: "background.paper" }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {user?.name ?? "My Profile"}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {user?.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem component={Link} href="/profile">
              <ProfileIcon sx={{ mr: 1.5, fontSize: 20 }} />
              <Typography variant="body2">Profile</Typography>
            </MenuItem>
            <MenuItem component={Link} href="/settings">
              <SettingsIcon sx={{ mr: 1.5, fontSize: 20 }} />
              <Typography variant="body2">Settings</Typography>
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => signOut({ redirect: true, callbackUrl: "/login" })}
            >
              <LogoutIcon sx={{ mr: 1.5, fontSize: 20, color: "error.main" }} />
              <Typography variant="body2" sx={{ color: "error.main" }}>
                Sign Out
              </Typography>
            </MenuItem>
          </Menu>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
