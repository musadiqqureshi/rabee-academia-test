import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  ClipboardList, Upload, FileText, Check, X, Loader2, Calendar,
} from "lucide-react";

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    loadAssignments();
  }, [user]);

  async function loadAssignments() {
    const { data: enr } = await supabase
      .from("enrollments")
      .select("subject_id")
      .eq("student_id", user!.id)
      .eq("status", "approved");
    if (!enr?.length) { setLoading(false); return; }

    const subjectIds = enr.map((e) => e.subject_id);
    const { data } = await supabase
      .from("assignments")
      .select("*, subjects(name), assignment_submissions(*)")
      .in("subject_id", subjectIds)
      .eq("is_active", true)
      .order("due_date", { ascending: false });
    if (data) setAssignments(data);
    setLoading(false);
  }

  async function handleSubmit(assignmentId: string) {
    if (!file || !user) return;
    setSubmitting(assignmentId);

    const ext = file.name.split(".").pop();
    const path = `submissions/${user.id}/${assignmentId}_${Date.now()}.${ext}`;
    await supabase.storage.from("lms").upload(path, file);
    const { data: { publicUrl } } = supabase.storage.from("lms").getPublicUrl(path);

    const existing = assignments.find((a) => a.id === assignmentId)?.assignment_submissions?.[0];
    if (existing) {
      await supabase.from("assignment_submissions").update({ submission_url: publicUrl, status: "resubmitted" }).eq("id", existing.id);
    } else {
      await supabase.from("assignment_submissions").insert({ assignment_id: assignmentId, student_id: user.id, submission_url: publicUrl, status: "submitted" });
    }

    setSubmitting(null);
    setFile(null);
    loadAssignments();
  }

  const statusBadge = (status: string) => {
    const s: Record<string, string> = {
      submitted: "bg-chart-5/10 text-chart-5",
      graded: "bg-accent/10 text-accent",
      resubmitted: "bg-primary/10 text-primary",
    };
    return `inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${s[status] || "bg-muted text-muted-foreground"}`;
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Assignments</h2>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <ClipboardList className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No assignments posted yet for your subjects.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const submission = a.assignment_submissions?.[0];
            const isLate = a.due_date && new Date(a.due_date) < new Date();
            return (
              <div key={a.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm">{a.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{a.subjects?.name}</p>
                      {a.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {a.due_date && (
                          <span className={`flex items-center gap-1 text-xs ${isLate ? "text-destructive" : "text-muted-foreground"}`}>
                            <Calendar className="w-3 h-3" />
                            Due: {new Date(a.due_date).toLocaleDateString()}
                          </span>
                        )}
                        {a.total_marks && <span className="text-xs text-muted-foreground">Marks: {a.total_marks}</span>}
                        {submission && (
                          <span className={statusBadge(submission.status)}>
                            {submission.status}
                            {submission.marks != null && ` (${submission.marks}/${a.total_marks})`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {submission?.feedback && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Feedback:</p>
                    <p className="text-xs">{submission.feedback}</p>
                  </div>
                )}

                {!submission || submission.status === "resubmitted" ? (
                  <div className="mt-3 pt-3 border-t border-border flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {file ? file.name : "Choose file"}
                    </button>
                    {file && (
                      <button
                        onClick={() => handleSubmit(a.id)}
                        disabled={submitting === a.id}
                        className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-1"
                      >
                        {submitting === a.id && <Loader2 className="w-3 h-3 animate-spin" />}
                        Submit
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
