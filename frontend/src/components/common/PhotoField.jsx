import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, ImageIcon, Trash2 } from "lucide-react";
import { api, formatApiError } from "@/lib/api";

const BASE = process.env.REACT_APP_BACKEND_URL;

export default function PhotoField({ memberId, value, onChange, size = 96, testid = "photo" }) {
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  const upload = async (file) => {
    if (!file) return;
    if (!memberId) {
      toast.error("Save the member first, then upload the photo.");
      return;
    }
    if (!file.type.startsWith("image/")) return toast.error("Please pick an image");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post(`/members/${memberId}/photo`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange?.(data.photo_url);
      toast.success("Photo uploaded");
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const clear = async () => {
    if (!memberId) return onChange?.(null);
    try {
      await api.delete(`/members/${memberId}/photo`);
      onChange?.(null);
      toast.success("Photo removed");
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const src = value ? (value.startsWith("http") ? value : `${BASE}${value}`) : null;

  return (
    <div className="flex items-center gap-4" data-testid={testid}>
      <div
        className="rounded-full bg-slate-100 border border-slate-200 overflow-hidden grid place-items-center shrink-0"
        style={{ width: size, height: size }}
      >
        {src ? (
          <img src={src} alt="member" className="w-full h-full object-cover" />
        ) : (
          <ImageIcon size={28} className="text-slate-400" />
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          data-testid={`${testid}-upload`}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Upload size={12} /> {busy ? "Uploading…" : src ? "Change" : "Upload"}
        </button>
        {src && (
          <button
            type="button"
            onClick={clear}
            data-testid={`${testid}-remove`}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 size={12} /> Remove
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
