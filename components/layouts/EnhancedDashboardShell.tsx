"use client";

import React from "react";
import {
  Box,
  Container,
  useTheme,
  useMediaQuery,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Stack,
  Typography,
  Avatar,
  Divider,
  Switch,
  List,
  ListItemIcon,
  ListItemText,
  ListItemButton,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Notifications as NotificationsIcon,
  AccountCircle as ProfileIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useSession, signOut } from "next-auth/react";
import { Sidebar } from "./Sidebar";
import Link from "next/link";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isTablet = useMediaQuery(theme.breakpoints.down("lg"));
  const [sidebarOpen, setSidebarOpen] = React.useState(!isMobile);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const profileAnchorEl = React.useRef<HTMLButtonElement>(null);
  const notificationsAnchorEl = React.useRef<HTMLButtonElement>(null);
  const { data: session } = useSession();
  const user = session?.user as { name?: string | null; email?: string | null; role?: string | null } | undefined;

  React.useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Mobile/Tablet Drawer */}
      {(isMobile || isTablet) && (
        <Drawer
          anchor="left"
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          sx={{
            "& .MuiDrawer-paper": {
              width: isMobile ? 280 : 80,
            },
          }}
        >
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </Drawer>
      )}

      {/* Desktop Sidebar */}
      {!isMobile && !isTablet && (
        <Box sx={{ bgcolor: "primary.main" }}>
          <Sidebar open={true} onClose={() => {}} />
        </Box>
      )}

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Top Navigation Bar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "background.paper",
            color: "text.primary",
            borderBottom: `1px solid ${theme.palette.divider}`,
            zIndex: theme.zIndex.drawer + 1,
          }}
        >
          <Toolbar
            sx={{
              px: { xs: 2, sm: 3, lg: 4 },
              py: 1,
              justifyContent: "space-between",
              minHeight: 64,
            }}
          >
            {/* Left: Menu Button + Search */}
            <Stack direction="row" spacing={1} alignItems="center">
              {(isMobile || isTablet) && (
                <IconButton
                  edge="start"
                  color="inherit"
                  aria-label="menu"
                  onClick={() => setSidebarOpen(true)}
                >
                  <MenuIcon />
                </IconButton>
              )}

              {/* Search Bar */}
              {!isMobile && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "action.hover",
                    borderRadius: 2,
                    px: 1.5,
                    width: 300,
                  }}
                >
                  <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
                  <input
                    type="text"
                    placeholder="Search..."
                    style={{
                      border: "none",
                      background: "none",
                      outline: "none",
                      flex: 1,
                      padding: "8px 0",
                      fontSize: "0.875rem",
                      color: "inherit",
                    }}
                  />
                </Box>
              )}
            </Stack>

            {/* Right: Notifications + Profile */}
            <Stack direction="row" spacing={1} alignItems="center">
              {/* Notifications */}
              <IconButton
                ref={notificationsAnchorEl}
                onClick={() => setNotificationsOpen(true)}
                color="inherit"
              >
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
              <Menu
                anchorEl={notificationsAnchorEl.current}
                open={notificationsOpen}
                onClose={() => setNotificationsOpen(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem>
                  <Stack spacing={0.5}>
                    <Typography variant="body2" fontWeight={600}>
                      New result submitted
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      2 minutes ago
                    </Typography>
                  </Stack>
                </MenuItem>
                <Divider />
                <MenuItem>
                  <Stack spacing={0.5}>
                    <Typography variant="body2" fontWeight={600}>
                      System maintenance scheduled
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      1 hour ago
                    </Typography>
                  </Stack>
                </MenuItem>
                <Divider />
                <MenuItem component={Link} href="/notifications">
                  <Typography variant="body2" color="primary.main">
                    View all notifications
                  </Typography>
                </MenuItem>
              </Menu>

              {/* Profile */}
              <Box
                ref={profileAnchorEl}
                onClick={() => setProfileMenuOpen(true)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  cursor: "pointer",
                  p: 0.5,
                  borderRadius: 1,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: "secondary.main",
                    fontWeight: 700,
                  }}
                >
                  {user?.name?.charAt(0) || "U"}
                </Avatar>
                {!isMobile && (
                  <Box>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {user?.name || "User"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {user?.role || "Unknown"}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Menu
                anchorEl={profileAnchorEl.current}
                open={profileMenuOpen}
                onClose={() => setProfileMenuOpen(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem
                  component={Link}
                  href="/profile"
                  sx={{ display: "flex", gap: 1 }}
                >
                  <ListItemIcon>
                    <ProfileIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Profile</ListItemText>
                </MenuItem>
                <MenuItem
                  component={Link}
                  href="/settings"
                  sx={{ display: "flex", gap: 1 }}
                >
                  <ListItemIcon>
                    <SettingsIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Settings</ListItemText>
                </MenuItem>
                <Divider />
                <MenuItem onClick={() => signOut({ redirect: true, callbackUrl: "/login" })}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  <ListItemText>Logout</ListItemText>
                </MenuItem>
              </Menu>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Main Content Area */}
        <Box
          sx={{
            flex: 1,
            overflow: "auto",
            p: { xs: 2, sm: 3, lg: 4 },
          }}
        >
          <Container maxWidth="xl" disableGutters>
            {children}
          </Container>
        </Box>
      </Box>
    </Box>
  );
}

export default DashboardShell;
