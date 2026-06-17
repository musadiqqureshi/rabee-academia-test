import { useEffect, useState } from "react";
import { Switch, Route, Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Atom, LogOut, LayoutDashboard, Users, BookOpen, Calendar,
  Video, ClipboardList, Bell, UserCheck,
} from "lucide-react";

import DashboardContent from "./DashboardContent";
import StudentsPage from "./StudentsPage";
import SchedulePage from "./SchedulePage";
import AssignmentsPage from "./AssignmentsPage";
import AttendancePage from "./AttendancePage";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/teacher/dashboard" },
  { icon: Users, label: "My Students", href: "/teacher/students" },
  { icon: BookOpen, label: "My Subjects", href: "/teacher/subjects" },
  { icon: Calendar, label: "Schedule", href: "/teacher/schedule" },
  { icon: ClipboardList, label: "Assignments", href: "/teacher/assignments" },
  { icon: UserCheck, label: "Attendance", href: "/teacher/attendance" },
  { icon: Video, label: "Class Links", href: "/teacher/class-links" },
];

export default function TeacherLayout() {
  const { user, signOut } = useAuth();
  const [location, navigate] = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="w-64 border-r border-border bg-card hidden lg:flex flex-col">
        <div className="p-4 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <Atom className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm">Rabee Academia</span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
              {user?.user_metadata?.full_name?.charAt(0) || "T"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.user_metadata?.full_name || "Teacher"}</p>
              <p className="text-xs text-muted-foreground">Teacher</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-secondary hover:text-foreground w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 border-b border-border flex items-center justify-between px-4 lg:px-6 bg-card shrink-0">
          <h2 className="text-sm font-semibold">Teacher Dashboard</h2>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-muted-foreground hover:text-foreground">
              <Bell className="w-4 h-4" />
            </button>
            <button
              onClick={handleSignOut}
              className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Switch>
            <Route path="/teacher/dashboard" component={DashboardContent} />
            <Route path="/teacher/students" component={StudentsPage} />
            <Route path="/teacher/schedule" component={SchedulePage} />
            <Route path="/teacher/assignments" component={AssignmentsPage} />
            <Route path="/teacher/attendance" component={AttendancePage} />
            <Route>
              <DashboardContent />
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}
