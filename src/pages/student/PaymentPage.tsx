import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  CreditCard, Landmark, Upload, Check, Loader2, ExternalLink,
  Copy, ArrowLeft, FileText,
} from "lucide-react";

export default function PaymentPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnrollment, setSelectedEnrollment] = useState<string | null>(null);
  const [method, setMethod] = useState<"assanpay" | "iban" | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    loadEnrollments();
  }, [user]);

  async function loadEnrollments() {
    const { data } = await supabase
      .from("enrollments")
      .select("*, subjects(name, fee, weekend_fee)")
      .eq("student_id", user!.id)
      .neq("payment_status", "verified")
      .order("enrolled_at", { ascending: false });
    if (data) setEnrollments(data);
    setLoading(false);
  }

  const ibanDetails = {
    bank: "Bank Alfalah",
    accountTitle: "Rabee Academia",
    iban: "PK51ALFH1234567890123456",
    swift: "ALFHPKKA",
  };

  async function handleAssanPay(enrollmentId: string) {
    setSelectedEnrollment(enrollmentId);
    setMethod("assanpay");
  }

  async function handleIbanUpload(enrollmentId: string) {
    if (!receiptFile || !user) return;
    setSubmitting(true);

    const fileExt = receiptFile.name.split(".").pop();
    const filePath = `receipts/${user.id}/${enrollmentId}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("payments")
      .upload(filePath, receiptFile);

    if (uploadError) {
      setSubmitting(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("payments")
      .getPublicUrl(filePath);

    const enrollment = enrollments.find((e) => e.id === enrollmentId);
    const fee = enrollment?.class_type === "weekend" && enrollment.subjects?.weekend_fee
      ? enrollment.subjects.weekend_fee
      : enrollment?.subjects?.fee || 0;

    await supabase.from("payments").insert({
      enrollment_id: enrollmentId,
      student_id: user.id,
      amount: fee,
      payment_method: "iban",
      payment_proof_url: publicUrl,
      status: "pending",
    });

    setDone(true);
    setSubmitting(false);
  }

  async function handleCopyIban() {
    await navigator.clipboard.writeText(ibanDetails.iban);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (done) {
    return (
      <div className="max-w-lg mx-auto pt-8 text-center">
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center text-accent mx-auto mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold mb-2">Payment Submitted!</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Your payment receipt has been uploaded. An admin will verify it shortly.
            You'll be notified once confirmed.
          </p>
          <button
            onClick={() => { setDone(false); setSelectedEnrollment(null); setMethod(null); setReceiptFile(null); loadEnrollments(); }}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm"
          >
            Back to Payments
          </button>
        </div>
      </div>
    );
  }

  if (method === "assanpay" && selectedEnrollment) {
    const enr = enrollments.find((e) => e.id === selectedEnrollment);
    const fee = enr?.class_type === "weekend" && enr?.subjects?.weekend_fee
      ? enr.subjects.weekend_fee
      : enr?.subjects?.fee || 0;

    return (
      <div className="max-w-lg mx-auto">
        <button
          onClick={() => { setMethod(null); setSelectedEnrollment(null); }}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">Pay with AssanPay</h3>
              <p className="text-xs text-muted-foreground">{enr?.subjects?.name}</p>
            </div>
          </div>

          <div className="bg-background rounded-lg p-4 mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Subject</span>
              <span className="font-medium">{enr?.subjects?.name}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Class Type</span>
              <span className="font-medium capitalize">{enr?.class_type}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t border-border">
              <span className="font-semibold">Total</span>
              <span className="font-bold text-lg text-primary">PKR {fee.toLocaleString()}</span>
            </div>
          </div>

          <form
            action="https://assanpay.com/payment"  // placeholder URL
            method="POST"
            target="_blank"
          >
            <input type="hidden" name="merchant_id" value="RABEE001" />
            <input type="hidden" name="order_id" value={`ENR-${selectedEnrollment}`} />
            <input type="hidden" name="amount" value={fee} />
            <input type="hidden" name="currency" value="PKR" />
            <input type="hidden" name="customer_email" value={user?.email || ""} />
            <input type="hidden" name="customer_name" value={user?.user_metadata?.full_name || ""} />
            <input type="hidden" name="callback_url" value={window.location.origin + "/student/payments"} />

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Proceed to AssanPay
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-3">
            You will be redirected to AssanPay's secure payment page.
          </p>
        </div>
      </div>
    );
  }

  if (method === "iban" && selectedEnrollment) {
    return (
      <div className="max-w-lg mx-auto">
        <button
          onClick={() => { setMethod(null); setSelectedEnrollment(null); }}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="rounded-xl border border-border bg-card p-6 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-chart-3/10 flex items-center justify-center text-chart-3">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">Bank Transfer / IBAN</h3>
              <p className="text-xs text-muted-foreground">Transfer the fee and upload your receipt</p>
            </div>
          </div>

          <div className="space-y-3 bg-background rounded-lg p-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Bank</span>
              <span className="font-medium">{ibanDetails.bank}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Account Title</span>
              <span className="font-medium">{ibanDetails.accountTitle}</span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span className="text-muted-foreground">IBAN</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium">{ibanDetails.iban}</span>
                <button
                  onClick={handleCopyIban}
                  className="p-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">SWIFT Code</span>
              <span className="font-mono text-xs font-medium">{ibanDetails.swift}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h4 className="text-sm font-semibold mb-3">Upload Payment Receipt</h4>
          <p className="text-xs text-muted-foreground mb-4">
            After making the transfer, upload the receipt or screenshot for admin verification.
          </p>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 transition-colors mb-4"
          >
            {receiptFile ? (
              <div className="flex items-center justify-center gap-2 text-accent">
                <FileText className="w-5 h-5" />
                <span className="text-sm font-medium">{receiptFile.name}</span>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload receipt</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, JPG, or PNG</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </div>

          <button
            onClick={() => handleIbanUpload(selectedEnrollment)}
            disabled={!receiptFile || submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? "Uploading..." : "Submit Receipt"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Payments</h2>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <CreditCard className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No pending payments. All your enrollments are settled.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enr) => {
            const fee = enr?.class_type === "weekend" && enr?.subjects?.weekend_fee
              ? enr.subjects.weekend_fee
              : enr?.subjects?.fee || 0;
            return (
              <div key={enr.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{enr.subjects?.name}</h4>
                      <p className="text-xs text-muted-foreground capitalize">{enr.class_type} classes</p>
                      <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        enr.payment_status === "paid" || enr.payment_status === "verified"
                          ? "bg-accent/10 text-accent"
                          : "bg-chart-5/10 text-chart-5"
                      }`}>
                        {enr.payment_status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary">PKR {fee.toLocaleString()}</p>
                  </div>
                </div>

                {(enr.payment_status === "unpaid" || enr.payment_status === "pending") && (
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                    <button
                      onClick={() => handleAssanPay(enr.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay with AssanPay
                    </button>
                    <button
                      onClick={() => { setSelectedEnrollment(enr.id); setMethod("iban"); }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary text-foreground text-xs font-medium hover:bg-secondary/80 transition-colors"
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      Bank Transfer / IBAN
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
