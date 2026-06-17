import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search, DollarSign, Check, X, Calendar, ExternalLink } from "lucide-react";

interface Payment {
  id: string;
  student_id: string;
  amount: number;
  payment_method: string;
  transaction_id: string | null;
  payment_proof_url: string | null;
  status: string;
  paid_at: string;
  profiles?: { full_name: string; email: string };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);
    const { data } = await supabase
      .from("payments")
      .select("*, profiles!payments_student_id_fkey(full_name, email)")
      .order("paid_at", { ascending: false });
    if (data) setPayments(data);
    setLoading(false);
  }

  async function verifyPayment(id: string) {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("payments").update({
      status: "verified",
      verified_by: user?.id,
      verified_at: new Date().toISOString(),
    }).eq("id", id);
    loadPayments();
  }

  async function rejectPayment(id: string) {
    await supabase.from("payments").update({ status: "failed" }).eq("id", id);
    loadPayments();
  }

  const filtered = payments.filter((p) => {
    const matchesSearch = p.profiles?.full_name?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || p.status === filter;
    return matchesSearch && matchesFilter;
  });

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-chart-5/10 text-chart-5",
      completed: "bg-accent/10 text-accent",
      verified: "bg-accent/10 text-accent",
      failed: "bg-destructive/10 text-destructive",
    };
    return `inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || "bg-muted text-muted-foreground"}`;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold">Payments ({payments.length})</h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="verified">Verified</option>
            <option value="failed">Failed</option>
          </select>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <DollarSign className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">No payments found.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Student</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Amount</th>
                  <th className="text-center p-3 font-medium text-muted-foreground hidden sm:table-cell">Method</th>
                  <th className="text-center p-3 font-medium text-muted-foreground hidden md:table-cell">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((payment) => (
                  <tr key={payment.id} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary text-xs font-bold">
                          {payment.profiles?.full_name?.charAt(0) || "?"}
                        </div>
                        <div>
                          <p className="font-medium">{payment.profiles?.full_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground hidden md:table-cell">{payment.profiles?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right font-medium">PKR {payment.amount.toLocaleString()}</td>
                    <td className="p-3 text-center hidden sm:table-cell">
                      <span className="text-xs capitalize">{payment.payment_method}</span>
                    </td>
                    <td className="p-3 text-center hidden md:table-cell">
                      <span className={statusBadge(payment.status)}>{payment.status}</span>
                    </td>
                    <td className="p-3 text-muted-foreground hidden lg:table-cell">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(payment.paid_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {payment.payment_proof_url && (
                        <a
                          href={payment.payment_proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-muted-foreground hover:text-primary transition-colors inline-block"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {payment.status === "pending" && (
                        <>
                          <button
                            onClick={() => verifyPayment(payment.id)}
                            className="p-1.5 text-accent hover:text-accent/80 transition-colors"
                            title="Verify payment"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => rejectPayment(payment.id)}
                            className="p-1.5 text-destructive hover:text-destructive/80 transition-colors"
                            title="Reject payment"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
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
