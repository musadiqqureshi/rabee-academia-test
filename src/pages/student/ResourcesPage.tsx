import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Video, Link as LinkIcon, Download, ExternalLink, Loader2, File } from "lucide-react";

export default function ResourcesPage() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadMaterials();
  }, [user]);

  async function loadMaterials() {
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("subject_id")
      .eq("student_id", user!.id)
      .eq("status", "approved");

    if (!enrollments?.length) { setLoading(false); return; }

    const subjectIds = enrollments.map((e) => e.subject_id);
    const { data } = await supabase
      .from("study_materials")
      .select("*, subjects(name)")
      .in("subject_id", subjectIds)
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (data) setMaterials(data);
    setLoading(false);
  }

  const typeIcon = (type: string) => {
    switch (type) {
      case "pdf": return <FileText className="w-5 h-5" />;
      case "video": return <Video className="w-5 h-5" />;
      case "link": return <LinkIcon className="w-5 h-5" />;
      default: return <File className="w-5 h-5" />;
    }
  };

  const typeColor = (type: string) => {
    switch (type) {
      case "pdf": return "bg-destructive/10 text-destructive";
      case "video": return "bg-accent/10 text-accent";
      case "link": return "bg-primary/10 text-primary";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Learning Resources</h2>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : materials.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No study materials available for your enrolled subjects yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {materials.map((m) => (
            <div key={m.id} className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${typeColor(m.file_type)}`}>
                  {typeIcon(m.file_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{m.title}</h4>
                  {m.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{m.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{m.subjects?.name}</p>
                </div>
                <a
                  href={m.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  {m.file_type === "link" ? <ExternalLink className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
