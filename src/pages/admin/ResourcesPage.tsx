import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  FileText, Plus, X, Check, Loader2, ExternalLink,
  Video, Link as LinkIcon, File, Trash2,
} from "lucide-react";

export default function ResourcesPage() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ subject_id: "", title: "", description: "", file_url: "", file_type: "pdf" });

  useEffect(() => {
    Promise.all([loadMaterials(), loadSubjects()]);
  }, []);

  async function loadMaterials() {
    const { data } = await supabase
      .from("study_materials")
      .select("*, subjects(name)")
      .order("created_at", { ascending: false });
    if (data) setMaterials(data);
    setLoading(false);
  }

  async function loadSubjects() {
    const { data } = await supabase.from("subjects").select("id, name").eq("is_active", true);
    if (data) setSubjects(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject_id || !form.title || !form.file_url) return;
    setSaving(true);
    await supabase.from("study_materials").insert({
      subject_id: form.subject_id,
      title: form.title,
      description: form.description || null,
      file_url: form.file_url,
      file_type: form.file_type,
      uploaded_by: user!.id,
    });
    setShowForm(false);
    setForm({ subject_id: "", title: "", description: "", file_url: "", file_type: "pdf" });
    setSaving(false);
    loadMaterials();
  }

  async function handleDelete(id: string) {
    await supabase.from("study_materials").update({ is_active: false }).eq("id", id);
    loadMaterials();
  }

  const typeIcon = (type: string) => {
    switch (type) {
      case "pdf": return <FileText className="w-4 h-4" />;
      case "video": return <Video className="w-4 h-4" />;
      case "link": return <LinkIcon className="w-4 h-4" />;
      default: return <File className="w-4 h-4" />;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Study Materials ({materials.length})</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Material</span>
        </button>
      </div>

      {showForm && (
        <div className="mb-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">New Study Material</h3>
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
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <textarea
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="url"
                placeholder="File URL or video link"
                value={form.file_url}
                onChange={(e) => setForm({ ...form, file_url: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <select
                value={form.file_type}
                onChange={(e) => setForm({ ...form, file_type: e.target.value })}
                className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="pdf">PDF / Document</option>
                <option value="video">Video</option>
                <option value="link">External Link</option>
                <option value="other">Other</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Add Material
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : materials.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No study materials uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {materials.map((m) => (
            <div key={m.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    {typeIcon(m.file_type)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm truncate">{m.title}</h4>
                    {m.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{m.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{m.subjects?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a href={m.file_url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-muted-foreground hover:text-primary transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleDelete(m.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
