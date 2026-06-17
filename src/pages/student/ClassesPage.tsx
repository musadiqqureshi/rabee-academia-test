import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Video, Calendar, ExternalLink, Loader2 } from "lucide-react";

export default function ClassesPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  async function loadData() {
    const { data: enrData } = await supabase
      .from("enrollments")
      .select("id, subject_id, assigned_teacher_id, class_type, subjects(name)")
      .eq("student_id", user!.id)
      .eq("status", "approved");
    if (enrData) setEnrollments(enrData);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">My Classes</h2>
      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Video className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No approved enrollments yet. Once an admin approves and assigns a teacher, class links will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enr) => (
            <div key={enr.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{enr.subjects?.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{enr.class_type} classes</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Your teacher hasn't shared a Google Meet link yet. Check back later.
                    </p>
                  </div>
                </div>
                <button
                  disabled
                  className="px-3 py-1.5 rounded-lg bg-secondary text-muted-foreground text-xs font-medium cursor-not-allowed"
                >
                  <ExternalLink className="w-3.5 h-3.5 inline mr-1" />
                  Join
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
