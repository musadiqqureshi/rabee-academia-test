import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, Video, CircleCheck, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function DashboardContent() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadEnrollments();
  }, [user]);

  async function loadEnrollments() {
    const { data } = await supabase
      .from("enrollments")
      .select("*, subjects(name, fee), profiles!enrollments_assigned_teacher_id_fkey(full_name)")
      .eq("student_id", user!.id)
      .order("enrolled_at", { ascending: false });
    if (data) setEnrollments(data);
    setLoading(false);
  }

  const approvedCount = enrollments.filter((e) => e.status === "approved").length;
  const pendingCount = enrollments.filter((e) => e.status === "pending").length;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-primary/20 to-primary/5">
          <p className="text-xs text-muted-foreground mb-1">Enrolled Subjects</p>
          <p className="text-xl font-bold">{approvedCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-chart-5/20 to-chart-5/5">
          <p className="text-xs text-muted-foreground mb-1">Pending</p>
          <p className="text-xl font-bold">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-accent/20 to-accent/5">
          <p className="text-xs text-muted-foreground mb-1">Payment Status</p>
          <p className="text-xl font-bold">
            {enrollments.some((e) => e.payment_status === "paid" || e.payment_status === "verified")
              ? "Paid"
              : "Unpaid"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 bg-gradient-to-br from-chart-3/20 to-chart-3/5">
          <p className="text-xs text-muted-foreground mb-1">Upcoming Classes</p>
          <p className="text-xl font-bold">0</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Not enrolled yet</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Select your subjects and start your learning journey.
          </p>
          <Link
            href="/student/enroll"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm"
          >
            Enroll Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold mb-3">My Enrollments</h3>
          {enrollments.map((enr) => (
            <div key={enr.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center text-primary shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{enr.subjects?.name || "Subject"}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {enr.class_type === "regular" ? "Regular Classes" : "Weekend Classes"}
                    </p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        enr.status === "approved" ? "bg-accent/10 text-accent" :
                        enr.status === "pending" ? "bg-chart-5/10 text-chart-5" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {enr.status === "approved" && <CircleCheck className="w-3 h-3" />}
                        {enr.status}
                      </span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        enr.payment_status === "paid" || enr.payment_status === "verified"
                          ? "bg-accent/10 text-accent"
                          : "bg-chart-5/10 text-chart-5"
                      }`}>
                        {enr.payment_status}
                      </span>
                      {enr.profiles?.full_name && (
                        <span className="text-xs text-muted-foreground">
                          Teacher: {enr.profiles.full_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold">PKR {enr.subjects?.fee?.toLocaleString() || "0"}</p>
                  {enr.status === "approved" && enr.assigned_teacher_id && (
                    <Link
                      href="/student/classes"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                    >
                      <Video className="w-3 h-3" />
                      Join Class
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
