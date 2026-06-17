import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search, BookOpen, Plus, Pencil, Trash2, X, Check, Loader2 } from "lucide-react";

interface Subject {
  id: string;
  name: string;
  slug: string;
  fee: number;
  weekend_fee: number | null;
  is_active: boolean;
  education_level_id: string | null;
}

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", fee: "", weekend_fee: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSubjects();
  }, []);

  async function loadSubjects() {
    setLoading(true);
    const { data } = await supabase
      .from("subjects")
      .select("*")
      .order("name");
    if (data) setSubjects(data);
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.slug || !form.fee) return;
    setSaving(true);
    const { error } = await supabase.from("subjects").insert({
      name: form.name,
      slug: form.slug,
      fee: parseFloat(form.fee),
      weekend_fee: form.weekend_fee ? parseFloat(form.weekend_fee) : null,
    });
    if (!error) {
      setShowForm(false);
      setForm({ name: "", slug: "", fee: "", weekend_fee: "" });
      loadSubjects();
    }
    setSaving(false);
  }

  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Subjects ({subjects.length})</h2>
        <div className="flex items-center gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Subject</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">New Subject</h3>
            <button onClick={() => setShowForm(false)} className="p-1 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Subject name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="text"
              placeholder="slug (e.g. fsc-physics)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="number"
              placeholder="Fee (PKR)"
              value={form.fee}
              onChange={(e) => setForm({ ...form, fee: e.target.value })}
              required
              min={0}
              className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Weekend fee"
                value={form.weekend_fee}
                onChange={(e) => setForm({ ...form, weekend_fee: e.target.value })}
                min={0}
                className="flex-1 px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <Check className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Save</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <BookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">
            {search ? "No subjects match your search." : "No subjects created yet."}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Subject</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">Slug</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Fee (PKR)</th>
                  <th className="text-right p-3 font-medium text-muted-foreground hidden md:table-cell">Weekend Fee</th>
                  <th className="text-center p-3 font-medium text-muted-foreground hidden sm:table-cell">Status</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((subject) => (
                  <tr key={subject.id} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="p-3 font-medium">{subject.name}</td>
                    <td className="p-3 text-muted-foreground hidden sm:table-cell">{subject.slug}</td>
                    <td className="p-3 text-right">{subject.fee.toLocaleString()}</td>
                    <td className="p-3 text-right text-muted-foreground hidden md:table-cell">
                      {subject.weekend_fee ? subject.weekend_fee.toLocaleString() : "-"}
                    </td>
                    <td className="p-3 text-center hidden sm:table-cell">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        subject.is_active ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
                      }`}>
                        {subject.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button className="p-1.5 text-muted-foreground hover:text-primary transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 text-muted-foreground hover:text-destructive transition-colors ml-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
