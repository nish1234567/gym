import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus, ShieldCheck } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader, Card, TextInput, PrimaryButton, GhostButton } from "@/components/admin/ui";

export default function UsersPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "admin" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/users");
      setItems(data);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "superadmin") load();
    else setLoading(false);
  }, [user]);

  if (user && user.role !== "superadmin") {
    return (
      <div>
        <PageHeader eyebrow="Access denied" title="Superadmin only." description="Only the system owner can manage admin users." />
      </div>
    );
  }

  const create = async () => {
    if (!form.email || !form.password || form.password.length < 6 || !form.name) {
      return toast.error("Name, email and 6+ char password required");
    }
    setSaving(true);
    try {
      await api.post("/admin/users", form);
      toast.success("User created");
      setForm({ name: "", email: "", password: "", role: "admin" });
      setCreating(false);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id, email) => {
    if (!window.confirm(`Delete ${email}?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid="users-page">
      <PageHeader
        eyebrow="Superadmin · Access"
        title="Admin users."
        description="Create or remove people who can access the control panel."
        action={
          !creating && (
            <PrimaryButton onClick={() => setCreating(true)} testid="users-add">
              <Plus size={14} /> Add admin
            </PrimaryButton>
          )
        }
      />

      {creating && (
        <Card className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} testid="user-name" />
            <TextInput label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} testid="user-email" />
            <TextInput label="Password (6+ chars)" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} testid="user-password" />
            <label className="block">
              <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">Role</div>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                data-testid="user-role"
                className="w-full h-11 bg-[#0a0a0a] border border-zinc-800 px-3 text-white focus:outline-none focus:border-[#FF3B30]"
              >
                <option value="admin">Admin (content only)</option>
                <option value="superadmin">Superadmin (full access)</option>
              </select>
            </label>
          </div>
          <div className="flex gap-3 mt-6">
            <PrimaryButton onClick={create} disabled={saving} testid="user-save">
              {saving ? "Creating…" : "Create user"}
            </PrimaryButton>
            <GhostButton onClick={() => setCreating(false)}>Cancel</GhostButton>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="text-zinc-500 text-sm">Loading…</div>
      ) : (
        <div className="space-y-3">
          {items.map((u) => (
            <div key={u.id} data-testid={`user-${u.id}`} className="border border-zinc-800 bg-[#0d0d0d] p-4 flex items-center gap-4">
              <ShieldCheck
                size={20}
                className={u.role === "superadmin" ? "text-[#FF3B30]" : "text-zinc-500"}
              />
              <div className="flex-1 min-w-0">
                <div className="font-display text-lg uppercase truncate">{u.name}</div>
                <div className="text-xs text-zinc-500 truncate">{u.email} · {u.role}</div>
              </div>
              {u.id !== user.id && (
                <button
                  onClick={() => remove(u.id, u.email)}
                  data-testid={`user-delete-${u.id}`}
                  className="h-9 w-9 inline-flex items-center justify-center border border-zinc-800 hover:border-[#FF3B30] hover:bg-[#FF3B30] text-zinc-400 hover:text-white"
                >
                  <Trash2 size={14} />
                </button>
              )}
              {u.id === user.id && (
                <span className="text-[10px] uppercase tracking-widest text-zinc-600">You</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
