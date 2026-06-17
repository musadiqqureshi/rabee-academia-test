import { type ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_DASHBOARDS, type UserRole } from "@/lib/roles";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  const role = user.user_metadata?.role as UserRole | undefined;

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    const redirectPath = ROLE_DASHBOARDS[role] || "/";
    return <Redirect to={redirectPath} />;
  }

  return <>{children}</>;
}
