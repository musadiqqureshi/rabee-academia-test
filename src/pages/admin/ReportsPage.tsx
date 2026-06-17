import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  TrendingUp, Users, DollarSign, BookOpen, Calendar,
  Loader2, BarChart3,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const COLORS = ["#6366f1", "#22d3ee", "#a78bfa", "#f59e0b", "#10b981"];

export default function ReportsPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSubjects: 0,
    totalEnrollments: 0,
    paidCount: 0,
    revenue: 0,
    pendingCount: 0,
  });
  const [enrollmentsBySubject, setEnrollmentsBySubject] = useState<any[]>([]);
  const [paymentsByMonth, setPaymentsByMonth] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    const { count: students } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student");
    const { count: teachers } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "teacher");
    const { count: subjects } = await supabase.from("subjects").select("*", { count: "exact", head: true }).eq("is_active", true);
    const { count: enrollments } = await supabase.from("enrollments").select("*", { count: "exact", head: true });
    const { count: paid } = await supabase.from("enrollments").select("*", { count: "exact", head: true }).eq("payment_status", "paid");
    const { count: pending } = await supabase.from("enrollments").select("*", { count: "exact", head: true }).eq("status", "pending");

    // Enrollments by subject
    const { data: enrData } = await supabase
      .from("enrollments")
      .select("subjects(name)");
    const subjectCounts: Record<string, number> = {};
    enrData?.forEach((e: any) => {
      const name = e.subjects?.[0]?.name || "Unknown";
      subjectCounts[name] = (subjectCounts[name] || 0) + 1;
    });
    const bySubject = Object.entries(subjectCounts).map(([n, count]) => ({ name: n, count }));

    // Payments by month
    const { data: payments } = await supabase
      .from("payments")
      .select("amount, paid_at")
      .eq("status", "completed");
    const monthCounts: Record<string, number> = {};
    payments?.forEach((p) => {
      const month = new Date(p.paid_at).toLocaleString("default", { month: "short", year: "2-digit" });
      monthCounts[month] = (monthCounts[month] || 0) + (p.amount || 0);
    });
    const byMonth = Object.entries(monthCounts).map(([month, amount]) => ({ month, amount }));

    setStats({
      totalStudents: students || 0,
      totalTeachers: teachers || 0,
      totalSubjects: subjects || 0,
      totalEnrollments: enrollments || 0,
      paidCount: paid || 0,
      revenue: payments?.reduce((s, p) => s + (p.amount || 0), 0) || 0,
      pendingCount: pending || 0,
    });
    setEnrollmentsBySubject(bySubject);
    setPaymentsByMonth(byMonth);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Reports & Analytics</h2>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl border border-border bg-card p-3 bg-gradient-to-br from-primary/20 to-primary/5">
          <p className="text-xs text-muted-foreground">Students</p>
          <p className="text-xl font-bold">{stats.totalStudents}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 bg-gradient-to-br from-accent/20 to-accent/5">
          <p className="text-xs text-muted-foreground">Teachers</p>
          <p className="text-xl font-bold">{stats.totalTeachers}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 bg-gradient-to-br from-chart-3/20 to-chart-3/5">
          <p className="text-xs text-muted-foreground">Enrollments</p>
          <p className="text-xl font-bold">{stats.totalEnrollments}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 bg-gradient-to-br from-chart-2/20 to-chart-2/5">
          <p className="text-xs text-muted-foreground">Revenue</p>
          <p className="text-xl font-bold">PKR {stats.revenue.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Enrollments by subject */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            Enrollments by Subject
          </h3>
          {enrollmentsBySubject.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={enrollmentsBySubject}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue by month */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-accent" />
            Revenue by Month
          </h3>
          {paymentsByMonth.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={paymentsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(value: number) => [`PKR ${value.toLocaleString()}`, "Revenue"]}
                />
                <Bar dataKey="amount" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold mb-3">Platform Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Pending Approvals</p>
            <p className="font-semibold text-lg">{stats.pendingCount}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Paid Enrollments</p>
            <p className="font-semibold text-lg">{stats.paidCount}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Active Subjects</p>
            <p className="font-semibold text-lg">{stats.totalSubjects}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Total Enrollments</p>
            <p className="font-semibold text-lg">{stats.totalEnrollments}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
