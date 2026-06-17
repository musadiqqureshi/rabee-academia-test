import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, Check, X, Loader2, Users } from "lucide-react";

export default function AttendancePage() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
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
      .eq("is_active", true);
    if (data) setSchedules(data);
    setLoading(false);
  }

  async function loadStudents(scheduleId: string) {
    const schedule = schedules.find((s) => s.id === scheduleId);
    if (!schedule) return;

    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("student_id, profiles!enrollments_student_id_fkey(full_name)")
      .eq("subject_id", schedule.subject_id)
      .eq("class_type", schedule.class_type)
      .eq("status", "approved");

    if (enrollments) setStudents(enrollments);

    // Load existing attendance for this date
    const { data: existing } = await supabase
      .from("attendance")
      .select("student_id, status")
      .eq("schedule_id", scheduleId)
      .eq("date", selectedDate);

    const attMap: Record<string, string> = {};
    existing?.forEach((a) => { attMap[a.student_id] = a.status; });
    setAttendance(attMap);
  }

  async function handleScheduleSelect(scheduleId: string) {
    setSelectedSchedule(scheduleId);
    loadStudents(scheduleId);
  }

  function toggleAttendance(studentId: string) {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "present" ? "absent" : "present",
    }));
  }

  async function handleSave() {
    if (!selectedSchedule) return;
    setSaving(true);

    const records = Object.entries(attendance).map(([student_id, status]) => ({
      schedule_id: selectedSchedule,
      student_id,
      date: selectedDate,
      status,
    }));

    // Delete existing records for this date + schedule, then insert
    await supabase.from("attendance").delete().eq("schedule_id", selectedSchedule).eq("date", selectedDate);
    if (records.length > 0) {
      await supabase.from("attendance").insert(records);
    }

    setSaving(false);
  }

  const presentCount = Object.values(attendance).filter((v) => v === "present").length;
  const totalCount = students.length;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Mark Attendance</h2>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : schedules.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No active class schedules. Admin needs to create schedules first.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Schedule selection */}
          <div className="lg:col-span-1 space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Classes</h3>
            {schedules.map((s) => (
              <button
                key={s.id}
                onClick={() => handleScheduleSelect(s.id)}
                className={`w-full text-left rounded-xl border p-3 transition-colors ${
                  selectedSchedule === s.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <p className="text-sm font-medium">{s.subjects?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{s.class_type} &middot; {s.day_of_week}</p>
                {s.start_time && <p className="text-xs text-muted-foreground">{s.start_time.slice(0, 5)} - {s.end_time?.slice(0, 5)}</p>}
              </button>
            ))}
          </div>

          {/* Attendance marking */}
          <div className="lg:col-span-2">
            {selectedSchedule ? (
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        if (selectedSchedule) loadStudents(selectedSchedule);
                      }}
                      className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <span className="text-xs text-muted-foreground">
                      {presentCount}/{totalCount} present
                    </span>
                  </div>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save
                  </button>
                </div>

                {students.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No students assigned to this class.</p>
                ) : (
                  <div className="space-y-2">
                    {students.map((enr) => (
                      <div
                        key={enr.student_id}
                        onClick={() => toggleAttendance(enr.student_id)}
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                          attendance[enr.student_id] === "present"
                            ? "bg-accent/10 border border-accent/20"
                            : attendance[enr.student_id] === "absent"
                            ? "bg-destructive/5 border border-destructive/20"
                            : "bg-background border border-border hover:border-primary/30"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary text-xs font-bold">
                            {enr.profiles?.full_name?.charAt(0) || "?"}
                          </div>
                          <span className="text-sm font-medium">{enr.profiles?.full_name || "Unknown"}</span>
                        </div>
                        <div>
                          {attendance[enr.student_id] === "present" ? (
                            <span className="flex items-center gap-1 text-xs text-accent font-medium"><Check className="w-4 h-4" /> Present</span>
                          ) : attendance[enr.student_id] === "absent" ? (
                            <span className="flex items-center gap-1 text-xs text-destructive font-medium"><X className="w-4 h-4" /> Absent</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Tap to mark</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card p-12 text-center">
                <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">Select a class from the left to mark attendance.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
