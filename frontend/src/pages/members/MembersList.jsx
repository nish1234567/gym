import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, CreditCard, CalendarPlus } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, Card, Btn, SearchBar, StatusChip, EmptyState, Input, Label, Select, Textarea } from "@/components/common/ui";
import Modal from "@/components/common/Modal";
import { fmtDate, statusFor, todayISO } from "@/lib/format";
import { useAuth } from "@/lib/auth";

const emptyMember = {
  name: "", phone: "", emergency_contact: "", email: "", gender: "", dob: "",
  height_cm: "", weight_kg: "", goal: "",
  joining_date: todayISO(), plan_id: "", trainer_id: "", notes: "",
};

export default function MembersList() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | {mode: 'new'|'edit', data}
  const [payModal, setPayModal] = useState(null); // {member}

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (q) params.q = q;
      if (filter) params.status = filter;
      const [{ data: ms }, { data: ps }, { data: ts }] = await Promise.all([
        api.get("/members", { params }),
        api.get("/plans"),
        api.get("/trainers"),
      ]);
      setMembers(ms);
      setPlans(ps);
      setTrainers(ts);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  // debounce search
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [q, filter]);

  const openNew = () => {
    setModal({
      mode: "new",
      data: { ...emptyMember, plan_id: plans[0]?.id || "" },
    });
  };
  const openEdit = (m) => setModal({ mode: "edit", data: { ...m } });

  const save = async () => {
    const d = modal.data;
    if (!d.name || !d.phone || !d.joining_date || !d.plan_id) {
      return toast.error("Name, phone, joining date and plan are required");
    }
    const payload = { ...d };
    ["height_cm", "weight_kg"].forEach((k) => {
      if (payload[k] === "" || payload[k] == null) delete payload[k];
      else payload[k] = Number(payload[k]);
    });
    ["emergency_contact", "email", "gender", "dob", "goal", "trainer_id", "notes"].forEach((k) => {
      if (payload[k] === "") delete payload[k];
    });
    try {
      if (modal.mode === "new") {
        await api.post("/members", payload);
        toast.success("Member added");
      } else {
        await api.put(`/members/${d.id}`, payload);
        toast.success("Member updated");
      }
      setModal(null);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const del = async (m) => {
    if (!window.confirm(`Delete ${m.name}? This removes their attendance history.`)) return;
    try {
      await api.delete(`/members/${m.id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const filterChips = [
    { k: "", label: "All" },
    { k: "active", label: "Active" },
    { k: "expiring_soon", label: "Expiring soon" },
    { k: "expired", label: "Expired" },
  ];

  return (
    <div data-testid="members-page">
      <PageHeader
        title="Members"
        description="Add, edit and track all your gym members."
        action={
          <Btn onClick={openNew} testid="add-member-btn">
            <Plus size={14} /> Add member
          </Btn>
        }
      />

      <Card className="p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <SearchBar value={q} onChange={setQ} placeholder="Search by name, phone or email…" testid="member-search" />
          <div className="flex gap-1.5" data-testid="member-filters">
            {filterChips.map((c) => (
              <button
                key={c.label}
                onClick={() => setFilter(c.k)}
                data-testid={`filter-${c.label.toLowerCase().replace(" ", "-")}`}
                className={`h-9 px-3 text-xs font-medium rounded-md transition ${
                  filter === c.k
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-slate-500">Loading…</div>
      ) : members.length === 0 ? (
        <EmptyState
          title="No members found"
          description={q || filter ? "Try clearing filters." : "Add your first member to get started."}
          action={<Btn onClick={openNew}><Plus size={14} /> Add member</Btn>}
        />
      ) : (
        <Card className="overflow-hidden" data-testid="members-table">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-widest text-slate-500 border-b border-slate-200">
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold">Expiry</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => {
                  const st = statusFor(m.expiry_date);
                  return (
                    <tr key={m.id} data-testid={`member-row-${m.id}`} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.phone}{m.email ? ` · ${m.email}` : ""}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{m.plan_name || "—"}</td>
                      <td className="px-4 py-3 text-slate-700">{fmtDate(m.joining_date)}</td>
                      <td className="px-4 py-3 text-slate-700">{fmtDate(m.expiry_date)}</td>
                      <td className="px-4 py-3"><StatusChip tone={st.tone}>{st.label}</StatusChip></td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Btn size="sm" variant="ghost" onClick={() => setPayModal({ member: m })} testid={`pay-${m.id}`}>
                            <CreditCard size={12} /> Pay
                          </Btn>
                          <Btn size="sm" variant="ghost" onClick={() => openEdit(m)} testid={`edit-${m.id}`}>
                            <Edit2 size={12} />
                          </Btn>
                          {user?.role === "owner" && (
                            <Btn size="sm" variant="ghost" onClick={() => del(m)} testid={`delete-${m.id}`}>
                              <Trash2 size={12} className="text-rose-600" />
                            </Btn>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Member form modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "new" ? "Add member" : "Edit member"}
        size="lg"
        testid="member-modal"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save} testid="member-save">Save</Btn>
          </>
        }
      >
        {modal && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full name" required><Input value={modal.data.name} onChange={(v) => setModal({ ...modal, data: { ...modal.data, name: v } })} testid="mf-name" /></Field>
            <Field label="Phone" required><Input value={modal.data.phone} onChange={(v) => setModal({ ...modal, data: { ...modal.data, phone: v } })} testid="mf-phone" /></Field>
            <Field label="Emergency contact"><Input value={modal.data.emergency_contact} onChange={(v) => setModal({ ...modal, data: { ...modal.data, emergency_contact: v } })} testid="mf-emergency" /></Field>
            <Field label="Email"><Input type="email" value={modal.data.email} onChange={(v) => setModal({ ...modal, data: { ...modal.data, email: v } })} testid="mf-email" /></Field>
            <Field label="Gender">
              <Select
                value={modal.data.gender}
                onChange={(v) => setModal({ ...modal, data: { ...modal.data, gender: v } })}
                placeholder="Select gender"
                options={[
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                  { value: "other", label: "Other" },
                ]}
                testid="mf-gender"
              />
            </Field>
            <Field label="Date of birth"><Input type="date" value={modal.data.dob} onChange={(v) => setModal({ ...modal, data: { ...modal.data, dob: v } })} /></Field>
            <Field label="Height (cm)"><Input type="number" value={modal.data.height_cm} onChange={(v) => setModal({ ...modal, data: { ...modal.data, height_cm: v } })} /></Field>
            <Field label="Weight (kg)"><Input type="number" value={modal.data.weight_kg} onChange={(v) => setModal({ ...modal, data: { ...modal.data, weight_kg: v } })} /></Field>
            <Field label="Joining date" required><Input type="date" value={modal.data.joining_date} onChange={(v) => setModal({ ...modal, data: { ...modal.data, joining_date: v } })} testid="mf-joining" /></Field>
            <Field label="Membership plan" required>
              <Select
                value={modal.data.plan_id}
                onChange={(v) => setModal({ ...modal, data: { ...modal.data, plan_id: v } })}
                options={plans.map((p) => ({ value: p.id, label: `${p.name} — ₹${p.price} · ${p.duration_days}d` }))}
                testid="mf-plan"
              />
            </Field>
            <Field label="Trainer">
              <Select
                value={modal.data.trainer_id || ""}
                onChange={(v) => setModal({ ...modal, data: { ...modal.data, trainer_id: v } })}
                placeholder="None"
                options={[{ value: "", label: "None" }, ...trainers.map((t) => ({ value: t.id, label: t.name }))]}
              />
            </Field>
            <Field label="Goal"><Input value={modal.data.goal} onChange={(v) => setModal({ ...modal, data: { ...modal.data, goal: v } })} placeholder="Fat loss, muscle gain…" /></Field>
            <div className="sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={modal.data.notes} onChange={(v) => setModal({ ...modal, data: { ...modal.data, notes: v } })} rows={2} />
            </div>
          </div>
        )}
      </Modal>

      <PayModal payModal={payModal} setPayModal={setPayModal} plans={plans} reload={load} />
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <Label required={required}>{label}</Label>
      {children}
    </div>
  );
}

function PayModal({ payModal, setPayModal, plans, reload }) {
  const [planId, setPlanId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedPlan = useMemo(() => plans.find((p) => p.id === planId), [plans, planId]);

  useEffect(() => {
    if (payModal) {
      const defP = plans.find((p) => p.id === payModal.member.plan_id) || plans[0];
      setPlanId(defP?.id || "");
      setAmount(defP?.price?.toString() || "");
      setMethod("cash");
      setNotes("");
    }
  }, [payModal, plans]);

  useEffect(() => {
    if (selectedPlan) setAmount(selectedPlan.price.toString());
  }, [selectedPlan]);

  const submit = async () => {
    if (!planId || !amount) return toast.error("Plan and amount required");
    setSaving(true);
    try {
      await api.post("/payments", {
        member_id: payModal.member.id,
        plan_id: planId,
        amount: Number(amount),
        method,
        notes: notes || undefined,
      });
      toast.success("Payment recorded · Expiry extended");
      setPayModal(null);
      reload();
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!payModal}
      onClose={() => setPayModal(null)}
      title={payModal ? `Record payment · ${payModal.member.name}` : ""}
      testid="pay-modal"
      footer={
        <>
          <Btn variant="ghost" onClick={() => setPayModal(null)}>Cancel</Btn>
          <Btn onClick={submit} disabled={saving} testid="pay-save">
            <CalendarPlus size={14} /> {saving ? "Saving…" : "Record & extend"}
          </Btn>
        </>
      }
    >
      {payModal && (
        <div className="space-y-4">
          <Field label="Plan" required>
            <Select
              value={planId}
              onChange={setPlanId}
              options={plans.map((p) => ({ value: p.id, label: `${p.name} — ₹${p.price} · ${p.duration_days}d` }))}
              testid="pay-plan"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Amount" required>
              <Input type="number" value={amount} onChange={setAmount} testid="pay-amount" />
            </Field>
            <Field label="Method">
              <Select
                value={method}
                onChange={setMethod}
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "card", label: "Card" },
                  { value: "upi", label: "UPI" },
                  { value: "bank", label: "Bank transfer" },
                  { value: "other", label: "Other" },
                ]}
              />
            </Field>
          </div>
          <Field label="Notes">
            <Textarea value={notes} onChange={setNotes} rows={2} placeholder="Optional" />
          </Field>
          <div className="text-xs text-slate-500 bg-slate-50 rounded-md p-3">
            Expiry will be extended from <span className="font-medium">
            {(() => {
              const today = new Date().toISOString().slice(0, 10);
              return payModal.member.expiry_date && payModal.member.expiry_date > today
                ? payModal.member.expiry_date
                : today;
            })()}
            </span> by <span className="font-medium">{selectedPlan?.duration_days || 0} days</span>.
          </div>
        </div>
      )}
    </Modal>
  );
}
