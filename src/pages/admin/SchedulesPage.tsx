import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Calendar, Plus, X, Check, Loader2, Video, ExternalLink } from "lucide-react";

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    subject_id: "",
    teacher_id: "",
    class_type: "regular",
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "10:00",
    google_meet_link: "",
  });

  useEffect(() => {
    Promise.all([loadSchedules(), loadTeachers(), loadSubjects()]);
  }, []);

  async function loadSchedules() {
    const { data } = await supabase
      .from("class_schedules")
      .select("*, subjects(name), profiles(full_name)")
      .order("day_of_week");
    if (data) setSchedules(data);
    setLoading(false);
  }

  async function loadTeachers() {
    const { data } = await supabase.from("profiles").select("id, full_name").eq("role", "teacher");
    if (data) setTeachers(data);
  }

  async function loadSubjects() {
    const { data } = await supabase.from("subjects").select("id, name").eq("is_active", true);
    if (data) setSubjects(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject_id || !form.teacher_id) return;
    setSaving(true);
    const { error } = await supabase.from("class_schedules").insert({
      subject_id: form.subject_id,
      teacher_id: form.teacher_id,
      class_type: form.class_type,
      day_of_week: form.day_of_week,
      start_time: form.start_time,
      end_time: form.end_time,
      google_meet_link: form.google_meet_link || null,
    });
    if (!error) {
      setShowForm(false);
      setForm({ subject_id: "", teacher_id: "", class_type: "regular", day_of_week: "Monday", start_time: "09:00", end_time: "10:00", google_meet_link: "" });
      loadSchedules();
    }
    setSaving(false);
  }

  async function toggleActive(id: string, current: boolean) {
    await supabase.from("class_schedules").update({ is_active: !current }).eq("id", id);
    loadSchedules();
  }

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Class Schedules ({schedules.length})</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Schedule</span>
        </button>
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">New Schedule</h3>
            <button onClick={() => setShowForm(false)} className="p-1 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={form.subject_id}
              onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
              required
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select subject...</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select
              value={form.teacher_id}
              onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
              required
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select teacher...</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
            </select>
            <select
              value={form.class_type}
              onChange={(e) => setForm({ ...form, class_type: e.target.value })}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="regular">Regular</option>
              <option value="weekend">Weekend</option>
            </select>
            <select
              value={form.day_of_week}
              onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {days.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="url"
              placeholder="Google Meet link"
              value={form.google_meet_link}
              onChange={(e) => setForm({ ...form, google_meet_link: e.target.value })}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 lg:col-span-2"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <Check className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:inline">Create Schedule</span>
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : schedules.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No schedules created yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {days.map((day) => {
            const daySchedules = schedules.filter((s) => s.day_of_week === day);
            if (daySchedules.length === 0) return null;
            return (
              <div key={day}>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{day}</h3>
                <div className="space-y-2">
                  {daySchedules.map((s) => (
                    <div key={s.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-medium text-sm">{s.subjects?.name}</h4>
                            <p className="text-xs text-muted-foreground">
                              {s.profiles?.full_name || "Unassigned"} &middot; {s.class_type}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)}
                            </p>
                            {s.google_meet_link && (
                              <a
                                href={s.google_meet_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                              >
                                <Video className="w-3 h-3" />
                                Meet Link
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleActive(s.id, s.is_active)}
                          className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                            s.is_active
                              ? "bg-accent/10 text-accent hover:bg-accent/20"
                              : "bg-muted text-muted-foreground hover:bg-secondary"
                          }`}
                        >
                          {s.is_active ? "Active" : "Inactive"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
