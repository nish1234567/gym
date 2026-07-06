import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, StatCard, StatusChip } from "@/components/common/ui";
import { fmtDate, fmtMoney, statusFor } from "@/lib/format";
import { Users, UserCheck, UserX, AlertCircle, IndianRupee, ArrowUpRight } from "lucide-react";

export default function Dashboard() {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get("/dashboard/stats")
      .then(({ data }) => setS(data))
      .catch((e) => toast.error(formatApiError(e)));
  }, []);

  if (!s) return <div className="text-sm text-slate-500">Loading dashboard…</div>;

  return (
    <div data-testid="dashboard-page">
      <PageHeader
        title="Dashboard"
        description="An at-a-glance view of your gym today."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total members" value={s.total_members} icon={Users} testid="stat-total" />
        <StatCard label="Active" value={s.active_members} icon={UserCheck} tone="green" testid="stat-active" />
        <StatCard label="Expired" value={s.expired_members} icon={UserX} tone="red" testid="stat-expired" />
        <StatCard label="Expiring in 7d" value={s.expiring_soon} icon={AlertCircle} tone="amber" testid="stat-expiring" />
        <StatCard label="Fees this month" value={fmtMoney(s.fees_this_month)} icon={IndianRupee} tone="blue" testid="stat-fees" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5" data-testid="dashboard-expiring">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">Expiring in next 7 days</div>
              <div className="text-xs text-slate-500 mt-0.5">Reach out to renew memberships.</div>
            </div>
            <Link to="/reports" className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1">
              View reports <ArrowUpRight size={12} />
            </Link>
          </div>
          {s.expiring_list.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">No memberships expiring soon 🎯</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {s.expiring_list.map((m) => {
                const st = statusFor(m.expiry_date);
                return (
                  <li key={m.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.phone} · {m.plan_name}</div>
                    </div>
                    <div className="text-right">
                      <StatusChip tone={st.tone}>{st.label}</StatusChip>
                      <div className="text-xs text-slate-500 mt-1">Expires {fmtDate(m.expiry_date)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="p-5" data-testid="dashboard-recent">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">Recent members</div>
              <div className="text-xs text-slate-500 mt-0.5">Latest 5 joins.</div>
            </div>
            <Link to="/members" className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1">
              All members <ArrowUpRight size={12} />
            </Link>
          </div>
          {s.recent_members.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">No members yet — add your first from the Members page.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {s.recent_members.map((m) => (
                <li key={m.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.phone} · {m.plan_name}</div>
                  </div>
                  <div className="text-xs text-slate-500">Joined {fmtDate(m.joining_date)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            <Metric label="Check-ins today" value={s.checkins_today} />
            <Metric label="Total trainers" value={s.total_trainers} />
            <Metric label="Active retention" value={s.total_members > 0 ? `${Math.round((s.active_members / s.total_members) * 100)}%` : "—"} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">{label}</div>
      <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
