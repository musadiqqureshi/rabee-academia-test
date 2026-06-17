import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search, UserPlus, Calendar, DollarSign, Loader2, Check, X, Pencil } from "lucide-react";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [budgetForm, setBudgetForm] = useState<{ teacher_id: string; subject_id: string; budget: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [tData, sData] = await Promise.all([
      supabase.from("profiles").select("id, full_name, phone, created_at, email").eq("role", "teacher").order("created_at", { ascending: false }),
      supabase.from("subjects").select("id, name").eq("is_active", true),
    ]);
    if (tData.data) {
      const enriched = await Promise.all(
        tData.data.map(async (t) => {
          const { data: assignments } = await supabase
            .from("teacher_assignments")
            .select("*, subjects(name)")
            .eq("teacher_id", t.id);
          return { ...t, assignments: assignments || [] };
        })
      );
      setTeachers(enriched);
    }
    if (sData.data) setSubjects(sData.data);
    setLoading(false);
  }

  async function setBudget(teacherId: string, subjectId: string, budget: number | null) {
    setSaving(true);
    if (budget !== null) {
      // upsert
      const existing = await supabase
        .from("teacher_assignments")
        .select("id")
        .eq("teacher_id", teacherId)
        .eq("subject_id", subjectId)
        .maybeSingle();

      if (existing.data) {
        await supabase.from("teacher_assignments").update({ budget }).eq("id", existing.data.id);
      } else {
        await supabase.from("teacher_assignments").insert({ teacher_id: teacherId, subject_id: subjectId, budget });
      }
    }
    setBudgetForm(null);
    setSaving(false);
    loadData();
  }

  const filtered = teachers.filter((t) =>
    t.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Teachers ({teachers.length})</h2>
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search teachers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <UserPlus className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">
            {search ? "No teachers match your search." : "No teachers registered yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((teacher) => (
            <div key={teacher.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center text-accent text-sm font-bold shrink-0">
                    {teacher.full_name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{teacher.full_name || "Unnamed"}</h4>
                    <p className="text-xs text-muted-foreground">{teacher.email || "-"}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    {new Date(teacher.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Subject assignments & budgets */}
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground mb-2">Subject Budgets</p>
                {teacher.assignments.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No subjects assigned yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {teacher.assignments.map((a: any) => (
                      <div key={a.id} className="flex items-center justify-between bg-background rounded-lg px-3 py-2">
                        <span className="text-xs font-medium">{a.subjects?.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {a.budget ? `PKR ${a.budget.toLocaleString()}` : "No budget"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => setBudgetForm({ teacher_id: teacher.id, subject_id: "", budget: "" })}
                  className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <DollarSign className="w-3 h-3" />
                  Set Budget
                </button>
              </div>

              {budgetForm && budgetForm.teacher_id === teacher.id && (
                <div className="mt-3 pt-3 border-t border-border bg-background rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <select
                      value={budgetForm.subject_id}
                      onChange={(e) => setBudgetForm({ teacher_id: budgetForm.teacher_id, subject_id: e.target.value, budget: budgetForm.budget })}
                      className="flex-1 px-2 py-1.5 rounded-lg bg-card border border-input text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="">Select subject...</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Budget (PKR)"
                      value={budgetForm.budget}
                      onChange={(e) => setBudgetForm({ teacher_id: budgetForm.teacher_id, subject_id: budgetForm.subject_id, budget: e.target.value })}
                      min={0}
                      className="w-32 px-2 py-1.5 rounded-lg bg-card border border-input text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      onClick={() => setBudgetForm(null)}
                      className="px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-secondary transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setBudget(teacher.id, budgetForm.subject_id, parseFloat(budgetForm.budget) || null)}
                      disabled={!budgetForm.subject_id || saving}
                      className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-1"
                    >
                      {saving && <Loader2 className="w-3 h-3 animate-spin" />}
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
