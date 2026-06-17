import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  ClipboardList, Plus, X, Check, Loader2, Upload, Calendar,
  Users, Download, Star,
} from "lucide-react";

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [form, setForm] = useState({ subject_id: "", title: "", description: "", due_date: "", total_marks: "" });

  useEffect(() => {
    if (!user) return;
    Promise.all([loadAssignments(), loadSubjects()]);
  }, [user]);

  async function loadAssignments() {
    const { data } = await supabase
      .from("assignments")
      .select("*, subjects(name)")
      .eq("teacher_id", user!.id)
      .order("created_at", { ascending: false });
    if (data) setAssignments(data);
    setLoading(false);
  }

  async function loadSubjects() {
    const { data } = await supabase
      .from("teacher_assignments")
      .select("subject_id, subjects(name)")
      .eq("teacher_id", user!.id);
      if (data) setSubjects(data.map((s) => ({ id: s.subject_id, name: (s.subjects as any)?.[0]?.name || "Unknown" })));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject_id || !form.title) return;
    setSaving(true);
    await supabase.from("assignments").insert({
      subject_id: form.subject_id,
      teacher_id: user!.id,
      title: form.title,
      description: form.description || null,
      due_date: form.due_date || null,
      total_marks: form.total_marks ? parseFloat(form.total_marks) : null,
    });
    setShowForm(false);
    setForm({ subject_id: "", title: "", description: "", due_date: "", total_marks: "" });
    setSaving(false);
    loadAssignments();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Assignments ({assignments.length})</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Assignment</span>
        </button>
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">New Assignment</h3>
            <button onClick={() => setShowForm(false)} className="p-1 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="space-y-3">
            <select
              value={form.subject_id}
              onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select subject...</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input
              type="text"
              placeholder="Assignment title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <textarea
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <input
                type="number"
                placeholder="Total marks"
                value={form.total_marks}
                onChange={(e) => setForm({ ...form, total_marks: e.target.value })}
                min={0}
                className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Post Assignment
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <ClipboardList className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No assignments posted yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div key={a.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <ClipboardList className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm">{a.title}</h4>
                    <p className="text-xs text-muted-foreground">{a.subjects?.name}</p>
                    {a.due_date && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        Due: {new Date(a.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAssignment(selectedAssignment === a.id ? null : a.id)}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium hover:bg-secondary/80 transition-colors"
                >
                  View Submissions
                </button>
              </div>

              {selectedAssignment === a.id && (
                <div className="mt-3 pt-3 border-t border-border">
                  <SubmissionsList assignmentId={a.id} totalMarks={a.total_marks} onUpdate={loadAssignments} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionsList({ assignmentId, totalMarks, onUpdate }: { assignmentId: string; totalMarks: number; onUpdate: () => void }) {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState<string | null>(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    loadSubmissions();
  }, [assignmentId]);

  async function loadSubmissions() {
    const { data } = await supabase
      .from("assignment_submissions")
      .select("*, profiles!assignment_submissions_student_id_fkey(full_name, email)")
      .eq("assignment_id", assignmentId)
      .order("submitted_at", { ascending: false });
    if (data) setSubmissions(data);
    setLoading(false);
  }

  async function handleGrade(submissionId: string) {
    setGrading(submissionId);
    await supabase.from("assignment_submissions").update({
      marks: parseFloat(marks),
      feedback: feedback || null,
      status: "graded",
      graded_at: new Date().toISOString(),
    }).eq("id", submissionId);
    setGrading(null);
    setMarks("");
    setFeedback("");
    loadSubmissions();
    onUpdate();
  }

  if (loading) return <Loader2 className="w-4 h-4 animate-spin text-primary mx-auto" />;
  if (submissions.length === 0) return <p className="text-xs text-muted-foreground text-center py-4">No submissions yet.</p>;

  return (
    <div className="space-y-3">
      {submissions.map((s) => (
        <div key={s.id} className="bg-background rounded-lg p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{s.profiles?.full_name || "Unknown"}</p>
              <p className="text-xs text-muted-foreground">{s.profiles?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Submitted: {new Date(s.submitted_at).toLocaleString()}
              </p>
            </div>
            <a
              href={s.submission_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>

          {s.status === "graded" ? (
            <div className="mt-2 pt-2 border-t border-border/50">
              <div className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-chart-5" />
                <span className="text-sm font-semibold">{s.marks}{totalMarks ? `/${totalMarks}` : ""}</span>
              </div>
              {s.feedback && <p className="text-xs text-muted-foreground mt-1">{s.feedback}</p>}
            </div>
          ) : (
            <div className="mt-2 pt-2 border-t border-border/50 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder={`Marks${totalMarks ? ` (max ${totalMarks})` : ""}`}
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  max={totalMarks}
                  className="w-28 px-2 py-1.5 rounded-lg bg-card border border-input text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text"
                  placeholder="Feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="flex-1 px-2 py-1.5 rounded-lg bg-card border border-input text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  onClick={() => handleGrade(s.id)}
                  disabled={!marks || grading === s.id}
                  className="px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-medium hover:opacity-90 disabled:opacity-60 flex items-center gap-1"
                >
                  {grading === s.id && <Loader2 className="w-3 h-3 animate-spin" />}
                  Grade
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
