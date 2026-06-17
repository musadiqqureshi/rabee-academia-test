import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Users, BookOpen, Loader2, Mail, Calendar } from "lucide-react";

export default function StudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadStudents();
  }, [user]);

  async function loadStudents() {
    const { data } = await supabase
      .from("enrollments")
      .select("*, profiles!enrollments_student_id_fkey(full_name, email), subjects(name, fee)")
      .eq("assigned_teacher_id", user!.id)
      .eq("status", "approved")
      .order("enrolled_at", { ascending: false });
    if (data) setStudents(data);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">My Students ({students.length})</h2>
      {students.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No students assigned to you yet. Admin will assign students after enrollment approval.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {students.map((enr) => (
            <div key={enr.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                    {enr.profiles?.full_name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{enr.profiles?.full_name || "Unknown"}</h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" />
                      {enr.profiles?.email || "-"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {enr.subjects?.name} &middot; {enr.class_type} classes
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  {new Date(enr.enrolled_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
