import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, Edit2, X } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, TextInput, TextArea, PrimaryButton, GhostButton, Card } from "@/components/admin/ui";
import ImageUpload from "@/components/admin/ImageUpload";

/**
 * Generic CRUD list page for a content collection.
 *
 * fields: [{ key, label, type: 'text'|'textarea'|'number'|'checkbox'|'image', placeholder? }]
 * renderPreview(item) -> node
 */
export default function CrudList({
  slug,
  title,
  eyebrow,
  description,
  fields,
  emptyItem,
  renderPreview,
}) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // item being edited (or "new")
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/content/${slug}`);
      setItems(data);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [slug]);

  const startNew = () => setEditing({ ...emptyItem, __new: true });
  const startEdit = (item) => setEditing({ ...item });
  const cancel = () => setEditing(null);

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...editing };
      const isNew = payload.__new;
      delete payload.__new;
      if (isNew) delete payload.id;
      if (isNew) {
        await api.post(`/admin/${slug}`, payload);
      } else {
        await api.put(`/admin/${slug}/${payload.id}`, payload);
      }
      toast.success(isNew ? "Created" : "Updated");
      setEditing(null);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    try {
      await api.delete(`/admin/${slug}/${id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid={`crud-${slug}`}>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={
          <PrimaryButton onClick={startNew} testid={`${slug}-add`}>
            <Plus size={14} /> Add new
          </PrimaryButton>
        }
      />

      {editing && (
        <Card className="mb-8" data-testid={`${slug}-editor`}>
          <div className="flex items-center justify-between mb-6">
            <div className="font-display text-2xl uppercase">
              {editing.__new ? "New " + slug.slice(0, -1) : "Edit"}
            </div>
            <button
              onClick={cancel}
              className="text-zinc-500 hover:text-white"
              data-testid={`${slug}-cancel`}
            >
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {fields.map((f) => (
              <div
                key={f.key}
                className={f.type === "textarea" || f.type === "image" || f.type === "perks" ? "md:col-span-2" : ""}
              >
                <FieldRenderer
                  field={f}
                  value={editing[f.key]}
                  onChange={(v) => setEditing({ ...editing, [f.key]: v })}
                  testid={`${slug}-field-${f.key}`}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-8">
            <PrimaryButton onClick={save} disabled={saving} testid={`${slug}-save`}>
              <Save size={14} /> {saving ? "Saving…" : "Save"}
            </PrimaryButton>
            <GhostButton onClick={cancel} testid={`${slug}-cancel-btn`}>Cancel</GhostButton>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="text-zinc-500 text-sm">Loading…</div>
      ) : items.length === 0 ? (
        <Card>
          <div className="text-zinc-500 text-sm">No items yet — click <b className="text-white">Add new</b> to create one.</div>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              data-testid={`${slug}-row-${item.id}`}
              className="border border-zinc-800 bg-[#0d0d0d] p-4 flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">{renderPreview(item)}</div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => startEdit(item)}
                  data-testid={`${slug}-edit-${item.id}`}
                  className="h-9 w-9 inline-flex items-center justify-center border border-zinc-800 hover:border-white text-zinc-300 hover:text-white"
                  aria-label="Edit"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => remove(item.id)}
                  data-testid={`${slug}-delete-${item.id}`}
                  className="h-9 w-9 inline-flex items-center justify-center border border-zinc-800 hover:border-[#FF3B30] hover:bg-[#FF3B30] text-zinc-300 hover:text-white"
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FieldRenderer({ field, value, onChange, testid }) {
  if (field.type === "textarea") {
    return <TextArea label={field.label} value={value} onChange={onChange} rows={field.rows || 3} testid={testid} />;
  }
  if (field.type === "number") {
    return (
      <TextInput
        label={field.label}
        value={value ?? ""}
        onChange={(v) => onChange(v === "" ? 0 : Number(v))}
        placeholder={field.placeholder}
        type="number"
        testid={testid}
      />
    );
  }
  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-3 mt-6">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          data-testid={testid}
          className="h-5 w-5 accent-[#FF3B30]"
        />
        <span className="text-sm text-zinc-300">{field.label}</span>
      </label>
    );
  }
  if (field.type === "image") {
    return (
      <div>
        <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">
          {field.label}
        </div>
        <ImageUpload value={value} onChange={onChange} testid={testid} />
      </div>
    );
  }
  if (field.type === "perks") {
    const list = Array.isArray(value) ? value : [];
    return (
      <div>
        <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">
          {field.label}
        </div>
        <div className="space-y-2">
          {list.map((p, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={p}
                onChange={(e) => {
                  const nl = [...list];
                  nl[i] = e.target.value;
                  onChange(nl);
                }}
                data-testid={`${testid}-${i}`}
                className="flex-1 h-10 bg-[#0a0a0a] border border-zinc-800 px-3 text-white focus:outline-none focus:border-[#FF3B30]"
              />
              <button
                type="button"
                onClick={() => onChange(list.filter((_, j) => j !== i))}
                data-testid={`${testid}-remove-${i}`}
                className="h-10 w-10 border border-zinc-800 hover:border-[#FF3B30] text-zinc-400 hover:text-white inline-flex items-center justify-center"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onChange([...list, ""])}
            data-testid={`${testid}-add`}
            className="inline-flex items-center gap-2 border border-zinc-700 h-10 px-3 text-xs uppercase tracking-widest text-zinc-200 hover:bg-white/5"
          >
            <Plus size={14} /> Add perk
          </button>
        </div>
      </div>
    );
  }
  return (
    <TextInput
      label={field.label}
      value={value}
      onChange={onChange}
      placeholder={field.placeholder}
      testid={testid}
    />
  );
}
