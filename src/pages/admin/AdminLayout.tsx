import { Switch, Route, Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Atom, LogOut, LayoutDashboard, Users, BookOpen, DollarSign,
  Calendar, UserCheck, Bell, FileText, BarChart3, Settings,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin/dashboard" },
  { icon: UserCheck, label: "Enrollments", href: "/admin/enrollments" },
  { icon: Users, label: "Students", href: "/admin/students" },
  { icon: Users, label: "Teachers", href: "/admin/teachers" },
  { icon: BookOpen, label: "Subjects", href: "/admin/subjects" },
  { icon: DollarSign, label: "Payments", href: "/admin/payments" },
  { icon: Calendar, label: "Schedules", href: "/admin/schedules" },
  { icon: FileText, label: "Resources", href: "/admin/resources" },
  { icon: BarChart3, label: "Reports", href: "/admin/reports" },
  { icon: Bell, label: "Notifications", href: "/admin/notifications" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

import DashboardPage from "./DashboardContent";
import StudentsPage from "./StudentsPage";
import TeachersPage from "./TeachersPage";
import SubjectsPage from "./SubjectsPage";
import EnrollmentsPage from "./EnrollmentsPage";
import PaymentsPage from "./PaymentsPage";
import SchedulesPage from "./SchedulesPage";
import NotificationsPage from "./NotificationsPage";
import ResourcesPage from "./ResourcesPage";
import ReportsPage from "./ReportsPage";

export default function AdminLayout() {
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
              {user?.user_metadata?.full_name?.charAt(0) || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.user_metadata?.full_name || "Admin"}</p>
              <p className="text-xs text-muted-foreground">Admin</p>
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
          <h2 className="text-sm font-semibold">Admin Dashboard</h2>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-muted-foreground hover:text-foreground">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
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
            <Route path="/admin/dashboard" component={DashboardPage} />
            <Route path="/admin/students" component={StudentsPage} />
            <Route path="/admin/teachers" component={TeachersPage} />
            <Route path="/admin/subjects" component={SubjectsPage} />
            <Route path="/admin/enrollments" component={EnrollmentsPage} />
            <Route path="/admin/payments" component={PaymentsPage} />
            <Route path="/admin/schedules" component={SchedulesPage} />
            <Route path="/admin/notifications" component={NotificationsPage} />
            <Route path="/admin/resources" component={ResourcesPage} />
            <Route path="/admin/reports" component={ReportsPage} />
            <Route>
              <DashboardPage />
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}
