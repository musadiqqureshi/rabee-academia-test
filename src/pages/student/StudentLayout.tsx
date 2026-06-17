import { useEffect, useState } from "react";
import { Switch, Route, Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Atom, LogOut, LayoutDashboard, BookOpen, Video, Calendar,
  FileText, BarChart3, Bell, ClipboardPlus, CreditCard, ClipboardList,
} from "lucide-react";

import DashboardContent from "./DashboardContent";
import EnrollmentPage from "./EnrollmentPage";
import SubjectsPage from "./SubjectsPage";
import ClassesPage from "./ClassesPage";
import PaymentPage from "./PaymentPage";
import ResourcesPage from "./ResourcesPage";
import AssignmentsPage from "./AssignmentsPage";
import ProgressPage from "./ProgressPage";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/student/dashboard" },
  { icon: ClipboardPlus, label: "Enroll Now", href: "/student/enroll" },
  { icon: BookOpen, label: "My Subjects", href: "/student/subjects" },
  { icon: CreditCard, label: "Payments", href: "/student/payments" },
  { icon: Video, label: "Classes", href: "/student/classes" },
  { icon: Calendar, label: "Schedule", href: "/student/schedule" },
  { icon: FileText, label: "Resources", href: "/student/resources" },
  { icon: ClipboardList, label: "Assignments", href: "/student/assignments" },
  { icon: BarChart3, label: "Progress", href: "/student/progress" },
];

export default function StudentLayout() {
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
              {user?.user_metadata?.full_name?.charAt(0) || "S"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.user_metadata?.full_name || "Student"}</p>
              <p className="text-xs text-muted-foreground">Student</p>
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
          <h2 className="text-sm font-semibold">Student Dashboard</h2>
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
            <Route path="/student/dashboard" component={DashboardContent} />
            <Route path="/student/enroll" component={EnrollmentPage} />
            <Route path="/student/subjects" component={SubjectsPage} />
            <Route path="/student/payments" component={PaymentPage} />
            <Route path="/student/classes" component={ClassesPage} />
            <Route path="/student/resources" component={ResourcesPage} />
            <Route path="/student/assignments" component={AssignmentsPage} />
            <Route path="/student/progress" component={ProgressPage} />
            <Route>
              <DashboardContent />
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}
