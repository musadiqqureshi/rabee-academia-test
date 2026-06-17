import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DashboardContent() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    subjects: 0,
    paid: 0,
    pending: 0,
    revenue: 0,
  });

  useEffect(() => {
    async function loadStats() {
      const { count: students } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student");
      const { count: teachers } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "teacher");
      const { count: subjects } = await supabase.from("subjects").select("*", { count: "exact", head: true }).eq("is_active", true);
      const { count: paid } = await supabase.from("enrollments").select("*", { count: "exact", head: true }).eq("payment_status", "paid");
      const { count: pending } = await supabase.from("enrollments").select("*", { count: "exact", head: true }).eq("status", "pending");
      setStats({
        students: students || 0,
        teachers: teachers || 0,
        subjects: subjects || 0,
        paid: paid || 0,
        pending: pending || 0,
        revenue: 0,
      });
    }
    loadStats();
  }, []);

  const cards = [
    { label: "Total Students", value: stats.students, color: "from-primary/20 to-primary/5" },
    { label: "Paid Enrollments", value: stats.paid, color: "from-accent/20 to-accent/5" },
    { label: "Pending Approvals", value: stats.pending, color: "from-chart-5/20 to-chart-5/5" },
    { label: "Active Teachers", value: stats.teachers, color: "from-chart-3/20 to-chart-3/5" },
    { label: "Active Subjects", value: stats.subjects, color: "from-chart-4/20 to-chart-4/5" },
    { label: "Revenue", value: `PKR ${stats.revenue.toLocaleString()}`, color: "from-chart-2/20 to-chart-2/5" },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {cards.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border border-border bg-card p-4 bg-gradient-to-br ${stat.color}`}
          >
            <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-base font-semibold mb-2">Admin Dashboard</h3>
        <p className="text-sm text-muted-foreground">
          Manage students, teachers, subjects, enrollments, payments, and class schedules from the sidebar.
          Run the database migration in Supabase to enable all features.
        </p>
      </div>
    </>
  );
}
