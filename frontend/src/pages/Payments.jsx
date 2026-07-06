import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, EmptyState, StatusChip, Input, Label } from "@/components/common/ui";
import { fmtDate, fmtDateTime, fmtMoney, todayISO } from "@/lib/format";
import { CreditCard, ReceiptText } from "lucide-react";

export default function Payments() {
  const [tab, setTab] = useState("history");
  const [payments, setPayments] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState(todayISO());

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: hist }, { data: pend }] = await Promise.all([
        api.get("/payments", { params: { from_date: from || undefined, to_date: to || undefined } }),
        api.get("/payments/pending"),
      ]);
      setPayments(hist);
      setPending(pend);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [from, to]);

  const total = payments.reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div data-testid="payments-page">
      <PageHeader
        title="Payments"
        description="Record payments from the Members page. This page shows all payment history and pending fees."
      />

      <div className="flex gap-1 mb-4" data-testid="payment-tabs">
        {[
          { k: "history", label: "History", icon: ReceiptText },
          { k: "pending", label: `Pending (${pending.length})`, icon: CreditCard },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            data-testid={`tab-${t.k}`}
            className={`h-9 px-4 text-sm font-medium rounded-md transition ${
              tab === t.k
                ? "bg-slate-900 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "history" && (
        <>
          <Card className="p-4 mb-4">
            <div className="flex items-end flex-wrap gap-4 justify-between">
              <div className="flex items-end gap-3 flex-wrap">
                <div>
                  <Label>From</Label>
                  <Input type="date" value={from} onChange={setFrom} className="max-w-[180px]" testid="pay-from" />
                </div>
                <div>
                  <Label>To</Label>
                  <Input type="date" value={to} onChange={setTo} className="max-w-[180px]" testid="pay-to" />
                </div>
                {(from || to !== todayISO()) && (
                  <Btn variant="ghost" size="md" onClick={() => { setFrom(""); setTo(todayISO()); }}>
                    Reset
                  </Btn>
                )}
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Total collected</div>
                <div className="text-2xl font-bold text-slate-900 mt-1" data-testid="pay-total">{fmtMoney(total)}</div>
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="text-sm text-slate-500">Loading…</div>
          ) : payments.length === 0 ? (
            <EmptyState title="No payments in this range" description="Try a different date range." />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-widest text-slate-500 border-b border-slate-200">
                      <th className="px-4 py-3 font-semibold">Member</th>
                      <th className="px-4 py-3 font-semibold">Plan</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Method</th>
                      <th className="px-4 py-3 font-semibold">Extended to</th>
                      <th className="px-4 py-3 font-semibold">Paid at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} data-testid={`payment-${p.id}`} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-medium text-slate-900">{p.member_name}</td>
                        <td className="px-4 py-3 text-slate-700">{p.plan_name}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{fmtMoney(p.amount)}</td>
                        <td className="px-4 py-3"><StatusChip tone="slate">{p.method}</StatusChip></td>
                        <td className="px-4 py-3 text-slate-700">{fmtDate(p.extends_to)}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{fmtDateTime(p.paid_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {tab === "pending" && (
        <>
          {pending.length === 0 ? (
            <EmptyState title="No pending fees" description="All active memberships are paid up 🎉" />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-widest text-slate-500 border-b border-slate-200">
                      <th className="px-4 py-3 font-semibold">Member</th>
                      <th className="px-4 py-3 font-semibold">Plan</th>
                      <th className="px-4 py-3 font-semibold">Expired on</th>
                      <th className="px-4 py-3 font-semibold">Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((m) => (
                      <tr key={m.id} className="border-b border-slate-100">
                        <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                        <td className="px-4 py-3 text-slate-700">{m.plan_name || "—"}</td>
                        <td className="px-4 py-3 text-rose-600 font-medium">{fmtDate(m.expiry_date)}</td>
                        <td className="px-4 py-3 text-slate-700">{m.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
