import type { PermissionAction, PermissionResource, RoleName } from "@/types/permissions";

export type NavigationItem = {
  label: string;
  href: `/${string}`;
  action: PermissionAction;
  resource: PermissionResource;
  group: "department" | "administration" | "general";
};

export type QuickAction = {
  label: string;
  href: `/${string}`;
  action: PermissionAction;
  resource: PermissionResource;
};

export type RoleMetadata = {
  key: RoleName;
  label: string;
  pageTitle: string;
  description: string;
  responsibilities: string[];
  dashboardVariant: "admin" | "department" | "academic" | "student";
};

const roleMetadataMap: Record<RoleName, RoleMetadata> = {
  UNIVERSITY_ADMIN: {
    key: "UNIVERSITY_ADMIN",
    label: "University Administrator",
    pageTitle: "Dashboard overview",
    description: "Access your enterprise oversight, audit trails, and permission-aware controls from a single secure workspace.",
    responsibilities: [
      "Manage university user accounts, roles, and permissions.",
      "Configure academic structure and review system activity.",
      "Access reports, settings, and audit workflows for enterprise administration.",
    ],
    dashboardVariant: "admin",
  },
  HOD: {
    key: "HOD",
    label: "Head of Department",
    pageTitle: "Department operations",
    description: "Manage departmental allocations, review submitted results, handle complaints, and monitor department performance without reaching system-level settings.",
    responsibilities: [
      "Oversee department courses and allocations.",
      "Review result drafts from lecturers.",
      "Approve department-level academic workflows.",
    ],
    dashboardVariant: "department",
  },
  LECTURER: {
    key: "LECTURER",
    label: "Lecturer",
    pageTitle: "Teaching workspace",
    description: "Enter results and manage the courses assigned to you.",
    responsibilities: ["Enter student results and update result drafts.", "Access assigned course information."],
    dashboardVariant: "academic",
  },
  DEAN: {
    key: "DEAN",
    label: "Dean",
    pageTitle: "Faculty oversight",
    description: "Review faculty-level result submissions and monitor academic approval workflows.",
    responsibilities: ["Review and approve faculty result submissions.", "Monitor academic review workflows."],
    dashboardVariant: "academic",
  },
  EXAM_OFFICER: {
    key: "EXAM_OFFICER",
    label: "Exam Officer",
    pageTitle: "Examination operations",
    description: "Publish official results and coordinate examination workflows.",
    responsibilities: ["Publish official results and academic transcripts.", "Manage examination outcome workflows and certification processing."],
    dashboardVariant: "academic",
  },
  STUDENT: {
    key: "STUDENT",
    label: "Student",
    pageTitle: "Student portal",
    description: "View published results and your academic records.",
    responsibilities: ["View published results and transcripts.", "Access personal academic outcome records."],
    dashboardVariant: "student",
  },
};

const roleNavigationMap: Record<RoleName, NavigationItem[]> = {
  UNIVERSITY_ADMIN: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "Users", href: "/administration/users", action: "read", resource: "users", group: "administration" },
    { label: "Roles", href: "/administration/roles", action: "read", resource: "roles", group: "administration" },
    { label: "Permissions", href: "/administration/permissions", action: "read", resource: "permissions", group: "administration" },
    { label: "Faculties", href: "/administration/faculties", action: "read", resource: "faculties", group: "administration" },
    { label: "Departments", href: "/administration/departments", action: "read", resource: "departments", group: "administration" },
    { label: "Programmes", href: "/administration/programmes", action: "read", resource: "programmes", group: "administration" },
    { label: "Sessions", href: "/administration/sessions", action: "read", resource: "sessions", group: "administration" },
    { label: "Semesters", href: "/administration/semesters", action: "read", resource: "semesters", group: "administration" },
    { label: "Grading", href: "/administration/grading", action: "read", resource: "grading", group: "administration" },
    { label: "Audit Logs", href: "/administration/audit-logs", action: "read", resource: "auditLogs", group: "administration" },
    { label: "Reports", href: "/reports", action: "read", resource: "reports", group: "general" },
    { label: "Settings", href: "/settings", action: "read", resource: "settings", group: "general" },
  ],
  HOD: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "Department courses", href: "/hod/courses", action: "read", resource: "courses", group: "department" },
    { label: "Manage allocations", href: "/hod/allocations", action: "update", resource: "allocations", group: "department" },
    { label: "Review results", href: "/hod/results", action: "review", resource: "results", group: "department" },
    { label: "Review complaints", href: "/hod/complaints", action: "read", resource: "complaints", group: "department" },
    { label: "Department reports", href: "/hod/reports", action: "read", resource: "reports", group: "department" },
    { label: "Department performance", href: "/hod/performance", action: "read", resource: "reports", group: "department" },
  ],
  LECTURER: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "My courses", href: "/academics/courses", action: "read", resource: "courses", group: "department" },
    { label: "Enter results", href: "/results/entry", action: "create", resource: "results", group: "department" },
  ],
  DEAN: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "Review results", href: "/results/review", action: "review", resource: "results", group: "department" },
    { label: "Faculty reports", href: "/reports", action: "read", resource: "reports", group: "general" },
  ],
  EXAM_OFFICER: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "Publish results", href: "/results/publication", action: "publish", resource: "results", group: "department" },
    { label: "Transcripts", href: "/results/transcripts", action: "create", resource: "transcripts", group: "department" },
  ],
  STUDENT: [
    { label: "Dashboard", href: "/dashboard", action: "read", resource: "dashboard", group: "general" },
    { label: "Results", href: "/results", action: "read", resource: "results", group: "general" },
    { label: "Transcripts", href: "/profile", action: "read", resource: "transcripts", group: "general" },
  ],
};

const roleQuickActionMap: Record<RoleName, QuickAction[]> = {
  UNIVERSITY_ADMIN: [
    { label: "Manage users", href: "/administration/users", action: "read", resource: "users" },
    { label: "Manage roles", href: "/administration/roles", action: "read", resource: "roles" },
    { label: "View audit logs", href: "/administration/audit-logs", action: "read", resource: "auditLogs" },
    { label: "View reports", href: "/reports", action: "read", resource: "reports" },
  ],
  HOD: [
    { label: "Open HoD module", href: "/hod", action: "read", resource: "dashboard" },
    { label: "Review results", href: "/hod/results", action: "review", resource: "results" },
    { label: "Manage allocations", href: "/hod/allocations", action: "update", resource: "allocations" },
    { label: "View complaints", href: "/hod/complaints", action: "read", resource: "complaints" },
  ],
  LECTURER: [
    { label: "Enter results", href: "/results/entry", action: "create", resource: "results" },
    { label: "View courses", href: "/academics/courses", action: "read", resource: "courses" },
  ],
  DEAN: [
    { label: "Review results", href: "/results/review", action: "review", resource: "results" },
    { label: "Faculty reports", href: "/reports", action: "read", resource: "reports" },
  ],
  EXAM_OFFICER: [
    { label: "Publish results", href: "/results/publication", action: "publish", resource: "results" },
    { label: "Manage transcripts", href: "/results/transcripts", action: "create", resource: "transcripts" },
  ],
  STUDENT: [
    { label: "View results", href: "/results", action: "read", resource: "results" },
    { label: "View profile", href: "/profile", action: "read", resource: "transcripts" },
  ],
};

function normalizeRole(role?: string | null): RoleName {
  const normalizedRole = role?.trim() ?? "";
  return normalizedRole in roleMetadataMap ? (normalizedRole as RoleName) : "UNIVERSITY_ADMIN";
}

function hasPermission(permissions: string[] | undefined, action: PermissionAction, resource: PermissionResource) {
  return (permissions ?? []).includes(`${action}:${resource}`);
}

export function getRoleMetadata(role?: string | null): RoleMetadata {
  return roleMetadataMap[normalizeRole(role)];
}

export function getNavigationItems(role?: string | null, permissions?: string[]): NavigationItem[] {
  const normalizedRole = normalizeRole(role);
  return roleNavigationMap[normalizedRole].filter((item) => hasPermission(permissions, item.action, item.resource));
}

export function getQuickActions(role?: string | null, permissions?: string[]): QuickAction[] {
  const normalizedRole = normalizeRole(role);
  return roleQuickActionMap[normalizedRole].filter((item) => hasPermission(permissions, item.action, item.resource));
}

export function isSystemAdministrationPath(pathname: string) {
  return pathname.startsWith("/administration") || pathname.startsWith("/settings") || pathname.startsWith("/api/administration");
}

export function isRoleAllowedForPath(role: string | null | undefined, pathname: string) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "UNIVERSITY_ADMIN") {
    return true;
  }

  return !isSystemAdministrationPath(pathname);
}
