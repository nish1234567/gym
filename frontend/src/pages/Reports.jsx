import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, EmptyState, StatusChip } from "@/components/common/ui";
import { fmtDate, fmtMoney, statusFor } from "@/lib/format";

export default function Reports() {
  const [tab, setTab] = useState("active");
  const [active, setActive] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [income, setIncome] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [{ data: a }, { data: e }, { data: i }] = await Promise.all([
          api.get("/reports/active-members"),
          api.get("/reports/expiring-members", { params: { days: 30 } }),
          api.get("/reports/monthly-income", { params: { months: 6 } }),
        ]);
        setActive(a);
        setExpiring(e);
        setIncome(i);
      } catch (e) {
        toast.error(formatApiError(e));
      }
    })();
  }, []);

  const download = (rows, filename) => {
    if (!rows.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [
      keys.join(","),
      ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  const maxIncome = Math.max(1, ...income.map((r) => r.income));

  return (
    <div data-testid="reports-page">
      <PageHeader title="Reports" description="Membership and income analytics." />

      <div className="flex gap-1 mb-4" data-testid="report-tabs">
        {[
          { k: "active", label: `Active (${active.length})` },
          { k: "expiring", label: `Expiring in 30d (${expiring.length})` },
          { k: "income", label: "Monthly income" },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            data-testid={`report-tab-${t.k}`}
            className={`h-9 px-4 text-sm font-medium rounded-md ${
              tab === t.k ? "bg-slate-900 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "active" && (
        <>
          <div className="flex justify-end mb-3">
            <Btn variant="ghost" size="sm" onClick={() => download(active, "active-members.csv")} testid="dl-active"><Download size={12} /> CSV</Btn>
          </div>
          <MemberTable rows={active} />
        </>
      )}

      {tab === "expiring" && (
        <>
          <div className="flex justify-end mb-3">
            <Btn variant="ghost" size="sm" onClick={() => download(expiring, "expiring-members.csv")} testid="dl-expiring"><Download size={12} /> CSV</Btn>
          </div>
          <MemberTable rows={expiring} />
        </>
      )}

      {tab === "income" && (
        <Card className="p-6" data-testid="income-chart">
          {income.length === 0 || income.every((r) => r.income === 0) ? (
            <EmptyState title="No income data yet" description="Record payments to see monthly trends." />
          ) : (
            <div className="space-y-5">
              {income.map((r) => (
                <div key={r.month_iso}>
                  <div className="flex items-center justify-between text-sm">
                    <div className="font-medium text-slate-900">{r.month}</div>
                    <div className="text-slate-700">{fmtMoney(r.income)} <span className="text-xs text-slate-400">· {r.payments} payments</span></div>
                  </div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-900 rounded-full transition-all"
                      style={{ width: `${(r.income / maxIncome) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function MemberTable({ rows }) {
  if (rows.length === 0) return <EmptyState title="No records" />;
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-widest text-slate-500 border-b border-slate-200">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">Plan</th>
              <th className="px-4 py-3 font-semibold">Expiry</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => {
              const st = statusFor(m.expiry_date);
              return (
                <tr key={m.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                  <td className="px-4 py-3 text-slate-700">{m.phone}</td>
                  <td className="px-4 py-3 text-slate-700">{m.plan_name}</td>
                  <td className="px-4 py-3 text-slate-700">{fmtDate(m.expiry_date)}</td>
                  <td className="px-4 py-3"><StatusChip tone={st.tone}>{st.label}</StatusChip></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
