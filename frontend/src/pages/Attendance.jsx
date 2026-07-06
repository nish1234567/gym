import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, UserCheck } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, SearchBar, EmptyState, Input, Label, StatusChip } from "@/components/common/ui";
import { fmtDateTime, todayISO } from "@/lib/format";

export default function Attendance() {
  const [date, setDate] = useState(todayISO());
  const [checkins, setCheckins] = useState([]);
  const [members, setMembers] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: att }, { data: ms }] = await Promise.all([
        api.get("/attendance", { params: { date } }),
        api.get("/members"),
      ]);
      setCheckins(att);
      setMembers(ms);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [date]);

  const checkedIds = new Set(checkins.map((c) => c.member_id));

  const search = q.trim().toLowerCase();
  const results = search
    ? members.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          (m.phone || "").toLowerCase().includes(search)
      ).slice(0, 8)
    : [];

  const checkIn = async (m) => {
    try {
      await api.post("/attendance", { member_id: m.id });
      toast.success(`${m.name} checked in`);
      setQ("");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid="attendance-page">
      <PageHeader
        title="Attendance"
        description="Daily check-in and history."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Check-in panel */}
        <Card className="p-5 lg:col-span-1" data-testid="checkin-panel">
          <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <UserCheck size={16} /> New check-in
          </div>
          <SearchBar value={q} onChange={setQ} placeholder="Search member by name or phone…" testid="checkin-search" />
          {q && (
            <div className="mt-3 border border-slate-200 rounded-md divide-y divide-slate-100 overflow-hidden">
              {results.length === 0 && (
                <div className="text-xs text-slate-500 px-3 py-3">No members match.</div>
              )}
              {results.map((m) => {
                const already = checkedIds.has(m.id);
                return (
                  <div key={m.id} className="flex items-center justify-between px-3 py-2 hover:bg-slate-50">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.phone}</div>
                    </div>
                    {already ? (
                      <StatusChip tone="green">Checked in</StatusChip>
                    ) : (
                      <Btn size="sm" onClick={() => checkIn(m)} testid={`checkin-${m.id}`}>
                        Check in
                      </Btn>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Today's list */}
        <Card className="p-5 lg:col-span-2" data-testid="attendance-list">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <CalendarCheck size={16} /> {checkins.length} check-in(s)
            </div>
            <div className="flex items-center gap-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={setDate} className="max-w-[180px]" testid="attendance-date" />
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-slate-500">Loading…</div>
          ) : checkins.length === 0 ? (
            <EmptyState title="No check-ins for this date" description="Use the search on the left to check-in a member." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {checkins.map((c) => (
                <li key={c.id} data-testid={`attendance-${c.id}`} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{c.member_name}</div>
                    <div className="text-xs text-slate-500">{c.member_phone}</div>
                  </div>
                  <div className="text-xs text-slate-500">{fmtDateTime(c.check_in_at)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
