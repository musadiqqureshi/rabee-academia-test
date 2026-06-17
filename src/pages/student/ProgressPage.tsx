import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, CheckCircle, BookOpen, Calendar, Loader2, TrendingUp } from "lucide-react";

export default function ProgressPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    assignmentsCompleted: 0,
    totalAssignments: 0,
    attendancePresent: 0,
    attendanceTotal: 0,
    avgScore: 0,
    enrolledSubjects: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadProgress();
  }, [user]);

  async function loadProgress() {
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("subject_id")
      .eq("student_id", user!.id)
      .eq("status", "approved");

    const subjectIds = enrollments?.map((e) => e.subject_id) || [];
    setStats((prev) => ({ ...prev, enrolledSubjects: subjectIds.length }));

    if (subjectIds.length > 0) {
      const { data: submissions } = await supabase
        .from("assignment_submissions")
        .select("status, marks")
        .eq("student_id", user!.id);

      const { count: totalAssignments } = await supabase
        .from("assignments")
        .select("*", { count: "exact", head: true })
        .in("subject_id", subjectIds)
        .eq("is_active", true);

      const { data: attendance } = await supabase
        .from("attendance")
        .select("status")
        .eq("student_id", user!.id);

      const completed = submissions?.filter((s) => s.status === "graded") || [];
      const avgScore = completed.length > 0
        ? completed.reduce((sum, s) => sum + (s.marks || 0), 0) / completed.length
        : 0;
      const present = attendance?.filter((a) => a.status === "present") || [];

      setStats({
        assignmentsCompleted: completed.length,
        totalAssignments: totalAssignments || 0,
        attendancePresent: present.length,
        attendanceTotal: attendance?.length || 0,
        avgScore,
        enrolledSubjects: subjectIds.length,
      });
    }

    setLoading(false);
  }

  const attendanceRate = stats.attendanceTotal > 0
    ? Math.round((stats.attendancePresent / stats.attendanceTotal) * 100)
    : 0;

  const completionRate = stats.totalAssignments > 0
    ? Math.round((stats.assignmentsCompleted / stats.totalAssignments) * 100)
    : 0;

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">My Progress</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-primary/20 to-primary/5">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-primary" />
            <p className="text-xs text-muted-foreground">Enrolled Subjects</p>
          </div>
          <p className="text-2xl font-bold">{stats.enrolledSubjects}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-accent/20 to-accent/5">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-accent" />
            <p className="text-xs text-muted-foreground">Assignments Done</p>
          </div>
          <p className="text-2xl font-bold">{stats.assignmentsCompleted}<span className="text-sm text-muted-foreground">/{stats.totalAssignments}</span></p>
          {completionRate > 0 && (
            <div className="mt-2 h-1.5 bg-background rounded-full overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: `${completionRate}%` }} />
            </div>
          )}
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-chart-3/20 to-chart-3/5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-chart-3" />
            <p className="text-xs text-muted-foreground">Attendance</p>
          </div>
          <p className="text-2xl font-bold">{attendanceRate}%</p>
          <p className="text-xs text-muted-foreground">{stats.attendancePresent}/{stats.attendanceTotal} sessions</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-chart-2/20 to-chart-2/5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-chart-2" />
            <p className="text-xs text-muted-foreground">Avg Score</p>
          </div>
          <p className="text-2xl font-bold">{stats.avgScore > 0 ? stats.avgScore.toFixed(1) : "-"}</p>
        </div>
      </div>

      {stats.enrolledSubjects === 0 && (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <BarChart3 className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            Enroll in subjects to start tracking your progress.
          </p>
        </div>
      )}
    </div>
  );
}
