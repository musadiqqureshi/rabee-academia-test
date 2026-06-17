import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, Loader2 } from "lucide-react";

export default function SchedulePage() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadSchedules();
  }, [user]);

  async function loadSchedules() {
    const { data } = await supabase
      .from("class_schedules")
      .select("*, subjects(name)")
      .eq("teacher_id", user!.id)
      .eq("is_active", true)
      .order("day_of_week");
    if (data) setSchedules(data);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">My Schedule</h2>
      {schedules.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No class schedules assigned yet. Admin will create schedules.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {schedules.map((s) => (
            <div key={s.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{s.subjects?.name}</h4>
                    <p className="text-xs text-muted-foreground capitalize">{s.class_type} &middot; {s.day_of_week || "TBD"}</p>
                  </div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {s.start_time && <p>{s.start_time.slice(0, 5)} - {s.end_time?.slice(0, 5)}</p>}
                  {s.google_meet_link && (
                    <a href={s.google_meet_link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block mt-1">
                      Meet link
                    </a>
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
