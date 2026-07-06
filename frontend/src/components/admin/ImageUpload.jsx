import { useState, useRef } from "react";
import { toast } from "sonner";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { api, mediaUrl, formatApiError } from "@/lib/api";

export default function ImageUpload({ value, onChange, testid = "image-upload" }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/admin/media", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange?.(data.url, data);
      toast.success(`Uploaded · ${(data.size_bytes / 1024).toFixed(0)} KB · ${data.width}×${data.height}`);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2" data-testid={testid}>
      <div className="flex items-start gap-3">
        <div className="w-32 h-24 border border-zinc-800 bg-[#0d0d0d] flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img
              src={mediaUrl(value)}
              alt="preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon size={24} className="text-zinc-700" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              data-testid={`${testid}-btn`}
              className="inline-flex items-center gap-2 border border-zinc-700 px-3 h-9 text-xs uppercase tracking-widest text-zinc-200 hover:bg-white/5 disabled:opacity-50"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange?.("")}
                data-testid={`${testid}-clear`}
                className="inline-flex items-center gap-2 border border-zinc-800 px-3 h-9 text-xs uppercase tracking-widest text-zinc-500 hover:text-red-400"
              >
                <X size={14} /> Clear
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div className="text-[10px] uppercase tracking-widest text-zinc-600">
            Auto-optimised · max 15 MB · JPG / PNG / WEBP
          </div>
        </div>
      </div>
    </div>
  );
}
