export type UserRole = "admin" | "teacher" | "student";

export const ROLES = {
  ADMIN: "admin" as const,
  TEACHER: "teacher" as const,
  STUDENT: "student" as const,
} as const;

export const ROLE_DASHBOARDS: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  teacher: "/teacher/dashboard",
  student: "/student/dashboard",
};
