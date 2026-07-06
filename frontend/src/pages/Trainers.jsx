import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, ChevronRight } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, EmptyState, Input, Label } from "@/components/common/ui";
import Modal from "@/components/common/Modal";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";

const empty = { name: "", phone: "", email: "", speciality: "", joined_at: "", active: true };

export default function Trainers() {
  const { user } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [assigned, setAssigned] = useState({}); // trainer_id -> members[]
  const [modal, setModal] = useState(null);
  const [openId, setOpenId] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get("/trainers");
      setTrainers(data);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };
  useEffect(() => { load(); }, []);

  const toggleOpen = async (t) => {
    if (openId === t.id) {
      setOpenId(null);
      return;
    }
    setOpenId(t.id);
    if (!assigned[t.id]) {
      try {
        const { data } = await api.get(`/trainers/${t.id}/members`);
        setAssigned((a) => ({ ...a, [t.id]: data }));
      } catch (e) {
        toast.error(formatApiError(e));
      }
    }
  };

  const save = async () => {
    const d = modal.data;
    if (!d.name) return toast.error("Name required");
    const payload = { ...d };
    ["phone", "email", "speciality", "joined_at"].forEach((k) => { if (payload[k] === "") delete payload[k]; });
    try {
      if (modal.mode === "new") await api.post("/trainers", payload);
      else await api.put(`/trainers/${d.id}`, payload);
      toast.success("Saved");
      setModal(null);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const del = async (t) => {
    if (!window.confirm(`Delete trainer ${t.name}?`)) return;
    try {
      await api.delete(`/trainers/${t.id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid="trainers-page">
      <PageHeader
        title="Trainers"
        description="Coach roster and their assigned members."
        action={<Btn onClick={() => setModal({ mode: "new", data: { ...empty } })} testid="add-trainer"><Plus size={14} /> Add trainer</Btn>}
      />

      {trainers.length === 0 ? (
        <EmptyState title="No trainers yet" description="Add your first trainer to assign members." />
      ) : (
        <div className="space-y-3">
          {trainers.map((t) => (
            <Card key={t.id} data-testid={`trainer-${t.id}`}>
              <button
                onClick={() => toggleOpen(t)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50/50 transition"
                data-testid={`trainer-toggle-${t.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-slate-900 text-white grid place-items-center font-semibold text-sm">
                    {t.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">
                      {[t.speciality, t.phone].filter(Boolean).join(" · ") || "—"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-600">
                    {t.assigned_count} member{t.assigned_count === 1 ? "" : "s"}
                  </span>
                  <ChevronRight size={14} className={`text-slate-400 transition ${openId === t.id ? "rotate-90" : ""}`} />
                </div>
              </button>
              {openId === t.id && (
                <div className="px-5 pb-5 border-t border-slate-100">
                  <div className="pt-4 pb-3 flex items-center justify-between gap-2">
                    <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Assigned members</div>
                    <div className="flex gap-1.5">
                      <Btn size="sm" variant="ghost" onClick={() => setModal({ mode: "edit", data: { ...t } })} testid={`edit-trainer-${t.id}`}>
                        <Edit2 size={12} /> Edit
                      </Btn>
                      {user?.role === "owner" && (
                        <Btn size="sm" variant="ghost" onClick={() => del(t)} testid={`delete-trainer-${t.id}`}>
                          <Trash2 size={12} className="text-rose-600" />
                        </Btn>
                      )}
                    </div>
                  </div>
                  {(assigned[t.id] || []).length === 0 ? (
                    <div className="text-sm text-slate-500 py-4">No members assigned yet. Assign a trainer when editing a member.</div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {(assigned[t.id] || []).map((m) => (
                        <li key={m.id} className="py-2 flex items-center justify-between text-sm">
                          <div>
                            <div className="font-medium text-slate-900">{m.name}</div>
                            <div className="text-xs text-slate-500">{m.phone} · {m.plan_name}</div>
                          </div>
                          <div className="text-xs text-slate-500">Expires {fmtDate(m.expiry_date)}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "new" ? "New trainer" : "Edit trainer"}
        testid="trainer-modal"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save} testid="trainer-save">Save</Btn>
          </>
        }
      >
        {modal && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label required>Name</Label>
              <Input value={modal.data.name} onChange={(v) => setModal({ ...modal, data: { ...modal.data, name: v } })} testid="trainer-name" />
            </div>
            <div><Label>Phone</Label><Input value={modal.data.phone} onChange={(v) => setModal({ ...modal, data: { ...modal.data, phone: v } })} /></div>
            <div><Label>Email</Label><Input type="email" value={modal.data.email} onChange={(v) => setModal({ ...modal, data: { ...modal.data, email: v } })} /></div>
            <div><Label>Speciality</Label><Input value={modal.data.speciality} onChange={(v) => setModal({ ...modal, data: { ...modal.data, speciality: v } })} placeholder="Strength, boxing, yoga…" /></div>
            <div><Label>Joined on</Label><Input type="date" value={modal.data.joined_at} onChange={(v) => setModal({ ...modal, data: { ...modal.data, joined_at: v } })} /></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
