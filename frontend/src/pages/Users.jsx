import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, ShieldCheck } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader, Card, Btn, EmptyState, Input, Label, Select, StatusChip } from "@/components/common/ui";
import Modal from "@/components/common/Modal";

export default function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "owner") load();
    else setLoading(false);
  }, [user]);

  if (user && user.role !== "owner") {
    return (
      <div>
        <PageHeader title="Users" description="Owner-only." />
        <EmptyState title="Access restricted" description="Only the gym owner can manage users." />
      </div>
    );
  }

  const create = async () => {
    const d = modal.data;
    if (!d.name || !d.email || !d.password || d.password.length < 6) {
      return toast.error("Name, email and 6+ char password required");
    }
    try {
      await api.post("/users", d);
      toast.success("User created");
      setModal(null);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const del = async (u) => {
    if (!window.confirm(`Delete ${u.email}?`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid="users-page">
      <PageHeader
        title="Users"
        description="Create or remove staff who can sign in."
        action={
          <Btn
            onClick={() => setModal({ mode: "new", data: { name: "", email: "", password: "", role: "receptionist" } })}
            testid="add-user"
          >
            <Plus size={14} /> Add user
          </Btn>
        }
      />

      {loading ? (
        <div className="text-sm text-slate-500">Loading…</div>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id} data-testid={`user-${u.id}`} className="p-4 flex items-center gap-4">
              <ShieldCheck size={20} className={u.role === "owner" ? "text-slate-900" : "text-slate-400"} />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-900 truncate">{u.name}</div>
                <div className="text-xs text-slate-500 truncate">{u.email}</div>
              </div>
              <StatusChip tone={u.role === "owner" ? "blue" : "slate"}>{u.role}</StatusChip>
              {u.id === user.id ? (
                <span className="text-xs text-slate-400 font-medium">You</span>
              ) : (
                <Btn size="sm" variant="ghost" onClick={() => del(u)} testid={`delete-user-${u.id}`}>
                  <Trash2 size={12} className="text-rose-600" />
                </Btn>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title="New user"
        testid="user-modal"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={create} testid="user-save">Create</Btn>
          </>
        }
      >
        {modal && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><Label required>Name</Label><Input value={modal.data.name} onChange={(v) => setModal({ ...modal, data: { ...modal.data, name: v } })} testid="user-name" /></div>
            <div><Label required>Email</Label><Input type="email" value={modal.data.email} onChange={(v) => setModal({ ...modal, data: { ...modal.data, email: v } })} testid="user-email" /></div>
            <div><Label required>Password</Label><Input type="password" value={modal.data.password} onChange={(v) => setModal({ ...modal, data: { ...modal.data, password: v } })} testid="user-password" /></div>
            <div className="sm:col-span-2">
              <Label>Role</Label>
              <Select
                value={modal.data.role}
                onChange={(v) => setModal({ ...modal, data: { ...modal.data, role: v } })}
                options={[
                  { value: "receptionist", label: "Receptionist (day-to-day)" },
                  { value: "owner", label: "Owner (full access)" },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
