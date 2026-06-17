import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Users, BookOpen, Calendar, Loader2 } from "lucide-react";

export default function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, subjects: 0, schedules: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadStats();
  }, [user]);

  async function loadStats() {
    const { count: students } = await supabase
      .from("enrollments")
      .select("*", { count: "exact", head: true })
      .eq("assigned_teacher_id", user!.id)
      .eq("status", "approved");

    const { data: assignments } = await supabase
      .from("teacher_assignments")
      .select("subject_id")
      .eq("teacher_id", user!.id);

    const { count: schedules } = await supabase
      .from("class_schedules")
      .select("*", { count: "exact", head: true })
      .eq("teacher_id", user!.id)
      .eq("is_active", true);

    setStats({
      students: students || 0,
      subjects: assignments?.length || 0,
      schedules: schedules || 0,
    });
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-primary/20 to-primary/5">
          <p className="text-xs text-muted-foreground mb-1">Assigned Students</p>
          <p className="text-xl font-bold">{stats.students}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-accent/20 to-accent/5">
          <p className="text-xs text-muted-foreground mb-1">My Subjects</p>
          <p className="text-xl font-bold">{stats.subjects}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-chart-3/20 to-chart-3/5">
          <p className="text-xs text-muted-foreground mb-1">Active Schedules</p>
          <p className="text-xl font-bold">{stats.schedules}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-base font-semibold mb-2">Welcome to Your Teaching Dashboard</h3>
        <p className="text-sm text-muted-foreground">
          Access your assigned students, subjects, class schedule, and Google Meet links from the sidebar.
          Fee and payment details are not visible to teachers.
        </p>
      </div>
    </>
  );
}
