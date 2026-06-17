import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import {
  Atom, ChevronRight, ChevronLeft, Check, Loader2, GraduationCap,
  BookOpen, Calendar, Sun, Moon,
} from "lucide-react";

type Step = "level" | "subject" | "type" | "review";

interface EducationLevel {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface Subject {
  id: string;
  name: string;
  slug: string;
  fee: number;
  weekend_fee: number | null;
  education_level_id: string;
}

export default function EnrollmentPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const [step, setStep] = useState<Step>("level");
  const [levels, setLevels] = useState<EducationLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [classType, setClassType] = useState<"regular" | "weekend">("regular");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    loadLevels();
  }, []);

  async function loadLevels() {
    const { data } = await supabase.from("education_levels").select("*").order("name");
    if (data) setLevels(data);
  }

  async function handleLevelSelect(levelId: string) {
    setSelectedLevel(levelId);
    const { data } = await supabase
      .from("subjects")
      .select("*")
      .eq("education_level_id", levelId)
      .eq("is_active", true)
      .order("name");
    if (data) setSubjects(data);
    setStep("subject");
  }

  function handleSubjectSelect(subjectId: string) {
    setSelectedSubject(subjectId);
    setStep("type");
  }

  function handleTypeSelect(type: "regular" | "weekend") {
    setClassType(type);
    setStep("review");
  }

  async function handleEnroll() {
    if (!user || !selectedSubject) return;
    setSubmitting(true);
    const { error } = await supabase.from("enrollments").insert({
      student_id: user.id,
      subject_id: selectedSubject,
      class_type: classType,
      status: "pending",
      payment_status: "unpaid",
    });
    if (!error) setDone(true);
    setSubmitting(false);
  }

  const subject = subjects.find((s) => s.id === selectedSubject);
  const level = levels.find((l) => l.id === selectedLevel);
  const fee = classType === "weekend" && subject?.weekend_fee ? subject.weekend_fee : subject?.fee || 0;

  if (done) {
    return (
      <div className="max-w-lg mx-auto pt-8 text-center">
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center text-accent mx-auto mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold mb-2">Enrollment Submitted!</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Your enrollment request for <strong>{subject?.name}</strong> ({classType} classes) has been submitted.
            An admin will review it shortly. You'll be notified once approved.
          </p>
          <button
            onClick={() => navigate("/student/dashboard")}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {(["level", "subject", "type", "review"] as Step[]).map((s, i) => {
          const labels: Record<Step, string> = { level: "Level", subject: "Subject", type: "Schedule", review: "Review" };
          const isActive = step === s;
          const isDone = (["level", "subject", "type", "review"] as Step[]).indexOf(step) > i;
          return (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                isActive ? "bg-primary/15 text-primary" :
                isDone ? "bg-accent/10 text-accent" :
                "bg-secondary text-muted-foreground"
              }`}>
                {isDone ? <Check className="w-3 h-3" /> : <span>{i + 1}</span>}
                <span className="hidden sm:inline">{labels[s]}</span>
              </div>
              {i < 3 && <div className="w-6 h-px bg-border" />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Education Level */}
      {step === "level" && (
        <div>
          <h2 className="text-lg font-semibold mb-1">Select Your Education Level</h2>
          <p className="text-sm text-muted-foreground mb-4">Choose the program you want to enroll in.</p>
          {levels.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center">
              <GraduationCap className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                No education levels available. Ask admin to set them up.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {levels.map((l) => (
                <button
                  key={l.id}
                  onClick={() => handleLevelSelect(l.id)}
                  className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-3 group-hover:bg-primary/20 transition-colors">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-sm">{l.name}</h3>
                  {l.description && (
                    <p className="text-xs text-muted-foreground mt-1">{l.description}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Subject Selection */}
      {step === "subject" && (
        <div>
          <button
            onClick={() => setStep("level")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to levels
          </button>
          <h2 className="text-lg font-semibold mb-1">Choose a Subject</h2>
          <p className="text-sm text-muted-foreground mb-4">
            {level?.name} — Select the subject you want to study.
          </p>
          {subjects.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center">
              <BookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">No subjects available for this level.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSubjectSelect(s.id)}
                  className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent mb-3 group-hover:bg-accent/20 transition-colors">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold">PKR {s.fee.toLocaleString()}</span>
                  </div>
                  <h3 className="font-semibold text-sm">{s.name}</h3>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Class Type */}
      {step === "type" && (
        <div>
          <button
            onClick={() => setStep("subject")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to subjects
          </button>
          <h2 className="text-lg font-semibold mb-1">Choose Class Schedule</h2>
          <p className="text-sm text-muted-foreground mb-4">
            {subject?.name} — Select when you'd like to attend classes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => handleTypeSelect("regular")}
              className={`rounded-xl border p-5 text-left transition-all ${
                classType === "regular"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-primary/50"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-3">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="font-semibold">Regular Classes</h3>
              <p className="text-xs text-muted-foreground mt-1">Weekday classes with fixed schedule</p>
              <p className="text-sm font-semibold mt-2">PKR {subject?.fee?.toLocaleString() || "0"}</p>
            </button>
            <button
              onClick={() => handleTypeSelect("weekend")}
              className={`rounded-xl border p-5 text-left transition-all ${
                classType === "weekend"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-primary/50"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-chart-3/10 flex items-center justify-center text-chart-3 mb-3">
                <Moon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold">Weekend Classes</h3>
              <p className="text-xs text-muted-foreground mt-1">Saturday/Sunday, flexible timing</p>
              <p className="text-sm font-semibold mt-2">
                PKR {(subject?.weekend_fee || subject?.fee || 0).toLocaleString()}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === "review" && (
        <div>
          <button
            onClick={() => setStep("type")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to schedule
          </button>
          <h2 className="text-lg font-semibold mb-4">Review Your Enrollment</h2>

          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Education Level</span>
              <span className="text-sm font-medium">{level?.name}</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subject</span>
              <span className="text-sm font-medium">{subject?.name}</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Class Type</span>
              <span className="text-sm font-medium capitalize">{classType}</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Fee</span>
              <span className="text-lg font-bold text-primary">PKR {fee.toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-chart-5/20 bg-chart-5/5 p-3">
            <p className="text-xs text-muted-foreground">
              After enrollment, an admin will review your request. You'll be able to make payment
              once your enrollment is approved.
            </p>
          </div>

          <button
            onClick={handleEnroll}
            disabled={submitting}
            className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? "Submitting..." : "Confirm Enrollment"}
          </button>
        </div>
      )}
    </div>
  );
}
