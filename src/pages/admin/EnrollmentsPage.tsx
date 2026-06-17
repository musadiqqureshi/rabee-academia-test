import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search, Check, X, UserCheck, Calendar, Loader2 } from "lucide-react";

interface Enrollment {
  id: string;
  student_id: string;
  subject_id: string;
  class_type: "regular" | "weekend";
  status: string;
  payment_status: string;
  assigned_teacher_id: string | null;
  enrolled_at: string;
  profiles?: { full_name: string; email: string };
  subjects?: { name: string; fee: number };
}

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    Promise.all([loadEnrollments(), loadTeachers()]);
  }, []);

  async function loadEnrollments() {
    setLoading(true);
    const { data } = await supabase
      .from("enrollments")
      .select("*, profiles!enrollments_student_id_fkey(full_name, email), subjects(name, fee)")
      .order("enrolled_at", { ascending: false });
    if (data) setEnrollments(data);
    setLoading(false);
  }

  async function loadTeachers() {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "teacher");
    if (data) setTeachers(data);
  }

  async function approveEnrollment(id: string) {
    await supabase.from("enrollments").update({ status: "approved" }).eq("id", id);
    loadEnrollments();
  }

  async function rejectEnrollment(id: string) {
    await supabase.from("enrollments").update({ status: "rejected" }).eq("id", id);
    loadEnrollments();
  }

  async function assignTeacher(enrollmentId: string, teacherId: string) {
    await supabase.from("enrollments").update({ assigned_teacher_id: teacherId }).eq("id", enrollmentId);
    loadEnrollments();
  }

  const filtered = enrollments.filter((e) => {
    const matchesSearch = e.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      e.subjects?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || e.status === filter;
    return matchesSearch && matchesFilter;
  });

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-chart-5/10 text-chart-5",
      approved: "bg-accent/10 text-accent",
      rejected: "bg-destructive/10 text-destructive",
      cancelled: "bg-muted text-muted-foreground",
    };
    return `inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || "bg-muted text-muted-foreground"}`;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold">Enrollments ({enrollments.length})</h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <UserCheck className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">No enrollments found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((enrollment) => (
            <div key={enrollment.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-medium text-sm">{enrollment.profiles?.full_name || "Unknown"}</h4>
                    <span className={statusBadge(enrollment.status)}>{enrollment.status}</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      enrollment.payment_status === "paid" || enrollment.payment_status === "verified"
                        ? "bg-accent/10 text-accent"
                        : "bg-chart-5/10 text-chart-5"
                    }`}>
                      {enrollment.payment_status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {enrollment.subjects?.name} &middot; {enrollment.class_type} &middot;
                    <span className="inline-flex items-center gap-1 ml-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {enrollment.status === "pending" && (
                    <>
                      <button
                        onClick={() => approveEnrollment(enrollment.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => rejectEnrollment(enrollment.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </>
                  )}

                  {enrollment.status === "approved" && (
                    <select
                      value={enrollment.assigned_teacher_id || ""}
                      onChange={(e) => assignTeacher(enrollment.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-background border border-input text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="">Assign teacher...</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.full_name}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
