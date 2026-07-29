export type RoleName =
  | "UNIVERSITY_ADMIN"
  | "HOD"
  | "LECTURER"
  | "DEAN"
  | "EXAM_OFFICER"
  | "STUDENT";

export type PermissionAction =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "publish"
  | "review";

export type PermissionResource =
  | "dashboard"
  | "users"
  | "roles"
  | "permissions"
  | "faculties"
  | "departments"
  | "programmes"
  | "sessions"
  | "semesters"
  | "grading"
  | "academicCalendars"
  | "notifications"
  | "auditLogs"
  | "settings"
  | "backups"
  | "courses"
  | "allocations"
  | "registrations"
  | "results"
  | "transcripts"
  | "complaints"
  | "reports";

export type Permission = {
  id: string;
  action: PermissionAction;
  resource: PermissionResource;
  description?: string;
};

export type Role = {
  id: string;
  name: RoleName;
  description?: string;
  permissions: Permission[];
};
