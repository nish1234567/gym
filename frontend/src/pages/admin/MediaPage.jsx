import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Upload, Loader2, Copy } from "lucide-react";
import { api, mediaUrl, formatApiError } from "@/lib/api";
import { PageHeader, Card, PrimaryButton } from "@/components/admin/ui";

export default function MediaPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/media");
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

  const upload = async (fileList) => {
    if (!fileList?.length) return;
    setUploading(true);
    try {
      for (const file of fileList) {
        const form = new FormData();
        form.append("file", file);
        await api.post("/admin/media", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      toast.success(`Uploaded ${fileList.length} file(s)`);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setUploading(false);
    }
  };

  const remove = async (mid) => {
    if (!window.confirm("Delete this image? Any content using it will show a broken image.")) return;
    try {
      await api.delete(`/admin/media/${mid}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url).then(() => toast.success("URL copied"));
  };

  return (
    <div data-testid="media-page">
      <PageHeader
        eyebrow="Content · Media"
        title="Media library."
        description="Every image uploaded across the site. Auto-optimised to reduce size without visible quality loss."
        action={
          <label className="inline-flex items-center gap-2 bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-[0.25em] text-xs font-bold h-11 px-6 cursor-pointer">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading…" : "Upload"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => upload(Array.from(e.target.files || []))}
              data-testid="media-upload-input"
            />
          </label>
        }
      />

      {loading ? (
        <div className="text-zinc-500 text-sm">Loading…</div>
      ) : items.length === 0 ? (
        <Card>
          <div className="text-zinc-500 text-sm">No media yet. Upload your first image using the button above.</div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((m) => (
            <div
              key={m.id}
              data-testid={`media-item-${m.id}`}
              className="border border-zinc-800 bg-[#0d0d0d] overflow-hidden group"
            >
              <div className="aspect-[4/3] bg-[#0a0a0a] relative overflow-hidden">
                <img src={mediaUrl(m.url)} alt={m.original_name || m.filename} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 text-xs">
                <div className="text-zinc-300 truncate" title={m.original_name}>{m.original_name || m.filename}</div>
                <div className="text-zinc-600 mt-1">
                  {m.width}×{m.height} · {(m.size_bytes / 1024).toFixed(0)} KB
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => copyUrl(mediaUrl(m.url))}
                    className="flex-1 inline-flex items-center justify-center gap-1 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white h-8 text-[10px] uppercase tracking-widest"
                    data-testid={`media-copy-${m.id}`}
                  >
                    <Copy size={12} /> URL
                  </button>
                  <button
                    onClick={() => remove(m.id)}
                    className="h-8 w-8 inline-flex items-center justify-center border border-zinc-800 hover:border-[#FF3B30] hover:bg-[#FF3B30] text-zinc-400 hover:text-white"
                    data-testid={`media-delete-${m.id}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
