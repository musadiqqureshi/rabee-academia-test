import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, Loader2 } from "lucide-react";

export default function SubjectsPage() {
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
      .select("*, subjects(name, fee, description), profiles!enrollments_assigned_teacher_id_fkey(full_name)")
      .eq("student_id", user!.id);
    if (data) setEnrollments(data);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">My Subjects</h2>
      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <BookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">You haven't enrolled in any subjects yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {enrollments.map((enr) => (
            <div key={enr.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">{enr.subjects?.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{enr.class_type} classes</p>
                  {enr.profiles?.full_name && (
                    <p className="text-xs text-muted-foreground mt-1">Teacher: {enr.profiles.full_name}</p>
                  )}
                  <span className={`inline-flex mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                    enr.status === "approved" ? "bg-accent/10 text-accent" : "bg-chart-5/10 text-chart-5"
                  }`}>
                    {enr.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
