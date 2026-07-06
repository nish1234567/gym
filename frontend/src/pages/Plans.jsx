import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, EmptyState, Input, Label, Select, StatusChip } from "@/components/common/ui";
import Modal from "@/components/common/Modal";
import { fmtMoney } from "@/lib/format";
import { useAuth } from "@/lib/auth";

const emptyPlan = { name: "", duration_type: "monthly", duration_days: 30, price: 0, active: true };
const DURATIONS = [
  { value: "monthly", label: "Monthly (30 days)", days: 30 },
  { value: "quarterly", label: "Quarterly (90 days)", days: 90 },
  { value: "halfyearly", label: "Half-yearly (180 days)", days: 180 },
  { value: "yearly", label: "Yearly (365 days)", days: 365 },
];

export default function Plans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/plans");
      setPlans(data);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    const d = modal.data;
    if (!d.name || !d.duration_days || d.price == null) return toast.error("Name, duration and price required");
    const payload = { ...d, duration_days: Number(d.duration_days), price: Number(d.price) };
    try {
      if (modal.mode === "new") {
        await api.post("/plans", payload);
        toast.success("Plan created");
      } else {
        await api.put(`/plans/${d.id}`, payload);
        toast.success("Plan updated");
      }
      setModal(null);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete plan "${p.name}"?`)) return;
    try {
      await api.delete(`/plans/${p.id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid="plans-page">
      <PageHeader
        title="Membership plans"
        description="Duration, price and status."
        action={<Btn onClick={() => setModal({ mode: "new", data: { ...emptyPlan } })} testid="add-plan"><Plus size={14} /> Add plan</Btn>}
      />

      {loading ? (
        <div className="text-sm text-slate-500">Loading…</div>
      ) : plans.length === 0 ? (
        <EmptyState title="No plans yet" action={<Btn onClick={() => setModal({ mode: "new", data: { ...emptyPlan } })}><Plus size={14} /> Add plan</Btn>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p) => (
            <Card key={p.id} data-testid={`plan-${p.id}`} className="p-5 flex flex-col">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 capitalize">{p.duration_type} · {p.duration_days} days</div>
                </div>
                <StatusChip tone={p.active ? "green" : "slate"}>{p.active ? "Active" : "Inactive"}</StatusChip>
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-6">{fmtMoney(p.price)}</div>
              <div className="mt-auto pt-6 flex gap-2">
                <Btn size="sm" variant="ghost" onClick={() => setModal({ mode: "edit", data: { ...p } })} testid={`edit-plan-${p.id}`}>
                  <Edit2 size={12} /> Edit
                </Btn>
                {user?.role === "owner" && (
                  <Btn size="sm" variant="ghost" onClick={() => del(p)} testid={`delete-plan-${p.id}`}>
                    <Trash2 size={12} className="text-rose-600" />
                  </Btn>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "new" ? "New plan" : "Edit plan"}
        testid="plan-modal"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save} testid="plan-save">Save</Btn>
          </>
        }
      >
        {modal && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label required>Plan name</Label>
              <Input value={modal.data.name} onChange={(v) => setModal({ ...modal, data: { ...modal.data, name: v } })} placeholder="e.g. Monthly" testid="plan-name" />
            </div>
            <div>
              <Label required>Duration type</Label>
              <Select
                value={modal.data.duration_type}
                onChange={(v) => {
                  const dt = DURATIONS.find((d) => d.value === v);
                  setModal({ ...modal, data: { ...modal.data, duration_type: v, duration_days: dt ? dt.days : modal.data.duration_days } });
                }}
                options={DURATIONS}
              />
            </div>
            <div>
              <Label required>Duration (days)</Label>
              <Input type="number" value={modal.data.duration_days} onChange={(v) => setModal({ ...modal, data: { ...modal.data, duration_days: v } })} />
            </div>
            <div>
              <Label required>Price (₹)</Label>
              <Input type="number" value={modal.data.price} onChange={(v) => setModal({ ...modal, data: { ...modal.data, price: v } })} testid="plan-price" />
            </div>
            <div>
              <Label>Status</Label>
              <Select
                value={modal.data.active ? "1" : "0"}
                onChange={(v) => setModal({ ...modal, data: { ...modal.data, active: v === "1" } })}
                options={[{ value: "1", label: "Active" }, { value: "0", label: "Inactive" }]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
