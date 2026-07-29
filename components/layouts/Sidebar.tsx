"use client";

import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  Divider,
  Tooltip,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  AdminPanelSettings as AdminIcon,
  School as StudentIcon,
  Assessment as ResultsIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  VerifiedUser as PermissionsIcon,
  Security as RolesIcon,
  Business as FacultyIcon,
  Apartment as DepartmentIcon,
  MenuBook as ProgrammeIcon,
  LibraryBooks as CoursesIcon,
  Grade as GradeIcon,
  BarChart as ReportsIcon,
  EventNote as SemesterIcon,
  Schedule as SessionIcon,
  History as AuditIcon,
  Description as TranscriptIcon,
  Group as UsersIcon,
  Logout as LogoutIcon,
  EditNote as EditIcon,
  CheckCircle as ReviewIcon,
  PublishedWithChanges as PublishIcon,
  Assignment as AssignmentIcon,
  Complaint as ComplaintIcon,
  Timeline as PerformanceIcon,
} from "@mui/icons-material";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Authorized } from "@/components/ui/Authorized";
import { getNavigationItems, getRoleMetadata } from "@/lib/permissions/role-config";
import { usePermissions } from "@/hooks/usePermissions";
import { usePathname } from "next/navigation";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const SIDEBAR_WIDTH = 280;
const MINI_SIDEBAR_WIDTH = 80;

// Icon mapping based on label or href
const getIconForItem = (label: string, href: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    // General
    Dashboard: <DashboardIcon />,
    Settings: <SettingsIcon />,
    Reports: <ReportsIcon />,
    
    // Administration
    Users: <UsersIcon />,
    Roles: <RolesIcon />,
    Permissions: <PermissionsIcon />,
    Faculties: <FacultyIcon />,
    Departments: <DepartmentIcon />,
    Programmes: <ProgrammeIcon />,
    Sessions: <SessionIcon />,
    Semesters: <SemesterIcon />,
    Grading: <GradeIcon />,
    "Audit Logs": <AuditIcon />,
    
    // HOD
    "Department courses": <CoursesIcon />,
    "Manage allocations": <AssignmentIcon />,
    "Review results": <ReviewIcon />,
    "Review complaints": <ComplaintIcon />,
    "Department reports": <ReportsIcon />,
    "Department performance": <PerformanceIcon />,
    
    // Lecturer
    "My courses": <CoursesIcon />,
    "Enter results": <EditIcon />,
    
    // Dean
    "Faculty reports": <ReportsIcon />,
    
    // Exam Officer
    "Publish results": <PublishIcon />,
    Transcripts: <TranscriptIcon />,
    
    // Student
    Results: <ResultsIcon />,
  };
  
  return iconMap[label] || <DashboardIcon />;
};

export function Sidebar({ open, onClose }: SidebarProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));
  const isTablet = useMediaQuery(theme.breakpoints.between("md", "lg"));
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { data: session } = useSession();
  const { permissions } = usePermissions();
  const pathname = usePathname();
  const user = session?.user as { role?: string | null } | undefined;
  const roleMeta = getRoleMetadata(user?.role);
  const navigationItems = getNavigationItems(user?.role, permissions);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const SidebarContent = () => (
    <Stack sx={{ height: "100%", p: { xs: 2, sm: 2 }, bgcolor: "primary.main", color: "white" }}>
      {/* Logo Section */}
      {!isTablet && (
        <Box sx={{ mb: 3, pb: 2, borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.5px",
              color: "secondary.main",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <DashboardIcon sx={{ fontSize: 28 }} />
            SLUGHUB
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.7)", display: "block", mt: 0.5 }}>
            University Results
          </Typography>
        </Box>
      )}

      {/* Role Info - Only on Desktop */}
      {!isTablet && (
        <Box sx={{ mb: 2, pb: 2, borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>
          <Typography variant="overline" sx={{ color: "secondary.main", letterSpacing: "0.5px" }}>
            Current Role
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
            {roleMeta.label}
          </Typography>
        </Box>
      )}

      {/* Navigation Items */}
      <List disablePadding sx={{ flex: 1, overflow: "auto" }}>
        {navigationItems.map((item) => (
          <Authorized
            key={item.href}
            action={item.action}
            resource={item.resource}
            fallback={null}
          >
            <Tooltip title={isTablet ? item.label : ""} placement="right">
              <ListItemButton
                component={Link}
                href={item.href}
                onClick={() => isMobile && onClose()}
                selected={isActive(item.href)}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  px: isTablet ? 1 : 1.5,
                  py: 1,
                  transition: "all 0.3s ease",
                  justifyContent: isTablet ? "center" : "flex-start",
                  "&:hover": {
                    bgcolor: "rgba(212, 160, 23, 0.15)",
                  },
                  "&.Mui-selected": {
                    bgcolor: "rgba(212, 160, 23, 0.2)",
                    color: "secondary.main",
                    fontWeight: 600,
                    "&:hover": {
                      bgcolor: "rgba(212, 160, 23, 0.25)",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isTablet ? 0 : 2,
                    color: "inherit",
                  }}
                >
                  {getIconForItem(item.label, item.href)}
                </ListItemIcon>
                {!isTablet && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: 500,
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </Authorized>
        ))}
      </List>

      {/* Logout Button */}
      <Box sx={{ pt: 2, borderTop: "1px solid rgba(255, 255, 255, 0.12)" }}>
        <Tooltip title={isTablet ? "Logout" : ""} placement="right">
          <ListItemButton
            onClick={() => signOut({ redirect: true, callbackUrl: "/login" })}
            sx={{
              borderRadius: 1.5,
              px: isTablet ? 1 : 1.5,
              py: 1,
              transition: "all 0.3s ease",
              justifyContent: isTablet ? "center" : "flex-start",
              color: "rgba(255, 255, 255, 0.7)",
              "&:hover": {
                bgcolor: "error.main",
                color: "white",
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 0, mr: isTablet ? 0 : 2, color: "inherit" }}>
              <LogoutIcon />
            </ListItemIcon>
            {!isTablet && (
              <ListItemText
                primary="Logout"
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 500,
                }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </Box>
    </Stack>
  );

  // Desktop: Permanent Sidebar
  if (isDesktop) {
    return (
      <Box
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          backgroundColor: "primary.main",
        }}
      >
        <Box
          sx={{
            height: "100vh",
            overflow: "auto",
            overflowX: "hidden",
            "&::-webkit-scrollbar": {
              width: 8,
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "rgba(255, 255, 255, 0.05)",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: 4,
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.3)",
              },
            },
          }}
        >
          <SidebarContent />
        </Box>
      </Box>
    );
  }

  // Tablet: Mini Sidebar
  if (isTablet) {
    return (
      <Box
        sx={{
          width: MINI_SIDEBAR_WIDTH,
          flexShrink: 0,
          backgroundColor: "primary.main",
        }}
      >
        <Box
          sx={{
            height: "100vh",
            overflow: "auto",
            overflowX: "hidden",
            "&::-webkit-scrollbar": {
              width: 6,
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "rgba(255, 255, 255, 0.05)",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: 3,
            },
          }}
        >
          <SidebarContent />
        </Box>
      </Box>
    );
  }

  // Mobile: Drawer
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true,
      }}
      PaperProps={{
        sx: {
          width: "75vw",
          maxWidth: 320,
          backgroundColor: "primary.main",
        },
      }}
    >
      <SidebarContent />
    </Drawer>
  );
}

export default Sidebar;
