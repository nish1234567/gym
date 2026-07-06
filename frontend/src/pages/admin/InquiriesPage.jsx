import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Mail, Phone } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card } from "@/components/admin/ui";

const STATUSES = ["new", "contacted", "booked", "closed"];

export default function InquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/inquiries");
      setItems(data);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/admin/inquiries/${id}`, { status });
      toast.success(`Marked ${status}`);
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    try {
      await api.delete(`/admin/inquiries/${id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const statusColor = (s) => {
    if (s === "new") return "text-[#FF3B30] border-[#FF3B30]";
    if (s === "contacted") return "text-amber-400 border-amber-400/50";
    if (s === "booked") return "text-emerald-400 border-emerald-400/50";
    return "text-zinc-500 border-zinc-700";
  };

  return (
    <div data-testid="inquiries-page">
      <PageHeader
        eyebrow="Leads · Inbox"
        title="Inquiries."
        description={`${items.length} total lead(s). Track outreach status.`}
      />
      {loading ? (
        <div className="text-zinc-500 text-sm">Loading…</div>
      ) : items.length === 0 ? (
        <Card>
          <div className="text-zinc-500 text-sm">No inquiries yet.</div>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((i) => (
            <div key={i.id} data-testid={`inquiry-${i.id}`} className="border border-zinc-800 bg-[#0d0d0d] p-5">
              <div className="flex items-start gap-6 flex-wrap">
                <div className="flex-1 min-w-[260px]">
                  <div className="font-display text-2xl uppercase text-white leading-none">{i.name}</div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <a href={`mailto:${i.email}`} className="inline-flex items-center gap-1 hover:text-white"><Mail size={12} /> {i.email}</a>
                    <a href={`tel:${i.phone}`} className="inline-flex items-center gap-1 hover:text-white"><Phone size={12} /> {i.phone}</a>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-widest">
                    <span className="border border-zinc-700 px-2 py-1 text-zinc-300">{i.interest}</span>
                    {i.preferred_date && <span className="border border-zinc-700 px-2 py-1 text-zinc-300">{i.preferred_date}</span>}
                    <span className="text-zinc-600 px-2 py-1">
                      {new Date(i.created_at).toLocaleString()}
                    </span>
                  </div>
                  {i.message && (
                    <div className="mt-3 text-sm text-zinc-300 border-l-2 border-zinc-800 pl-3">
                      {i.message}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className={`text-[10px] uppercase tracking-[0.3em] border px-3 py-1 ${statusColor(i.status)}`}>
                    {i.status || "new"}
                  </div>
                  <div className="flex gap-1">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => setStatus(i.id, s)}
                        data-testid={`inquiry-${i.id}-set-${s}`}
                        className={`text-[10px] uppercase tracking-widest px-2 h-7 border ${
                          i.status === s ? "bg-white/10 border-white text-white" : "border-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                    <button
                      onClick={() => remove(i.id)}
                      data-testid={`inquiry-${i.id}-delete`}
                      className="h-7 w-7 inline-flex items-center justify-center border border-zinc-800 hover:border-[#FF3B30] hover:bg-[#FF3B30] text-zinc-400 hover:text-white ml-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
