import { useState } from "react";
import { toast } from "sonner";
import { Upload, Download, FileText, Loader2 } from "lucide-react";
import { api, formatApiError, API_BASE } from "@/lib/api";
import Modal from "@/components/common/Modal";
import { Btn } from "@/components/common/ui";

export default function ImportMembersModal({ open, onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const upload = async () => {
    if (!file) return toast.error("Choose a CSV file first");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/members/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data);
      toast.success(`Imported ${data.imported} · Failed ${data.failed}`);
      if (data.imported > 0) onDone?.();
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const downloadTemplate = async () => {
    const token = localStorage.getItem("if_token");
    try {
      const res = await fetch(`${API_BASE}/members/import/template`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "members-template.csv";
      a.click();
    } catch (e) {
      toast.error("Could not download template");
    }
  };

  const reset = () => { setFile(null); setResult(null); };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose?.(); }}
      title="Import members from CSV"
      testid="import-modal"
      footer={
        <>
          <Btn variant="ghost" onClick={() => { reset(); onClose?.(); }}>Close</Btn>
          {!result && (
            <Btn onClick={upload} disabled={!file || busy} testid="import-submit">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {busy ? "Importing…" : "Import"}
            </Btn>
          )}
        </>
      }
    >
      {!result ? (
        <div className="space-y-4">
          <div className="text-sm text-slate-600">
            Bulk-add existing members from a spreadsheet. Required columns:
            <span className="font-medium text-slate-900"> name, phone, joining_date (YYYY-MM-DD), plan_name</span>.
          </div>

          <button
            onClick={downloadTemplate}
            className="w-full inline-flex items-center gap-2 h-11 px-4 rounded-md border border-slate-200 text-sm text-slate-700 hover:bg-slate-50"
            data-testid="import-template"
          >
            <Download size={14} /> Download CSV template
          </button>

          <label className="block">
            <div className="text-xs font-semibold text-slate-700 mb-1.5">CSV file</div>
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center bg-slate-50 hover:border-slate-300 transition">
              <FileText size={24} className="mx-auto text-slate-400 mb-2" />
              <div className="text-sm text-slate-700">
                {file ? <span className="font-medium">{file.name}</span> : "Click to select a .csv file"}
              </div>
              <div className="text-xs text-slate-500 mt-1">Max 5 MB · UTF-8 encoded</div>
              <input
                type="file"
                accept=".csv,text/csv"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                data-testid="import-file"
              />
            </div>
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-emerald-100 bg-emerald-50 p-4">
              <div className="text-xs uppercase tracking-widest text-emerald-700 font-semibold">Imported</div>
              <div className="text-3xl font-bold text-emerald-800 mt-1" data-testid="import-imported">{result.imported}</div>
            </div>
            <div className="rounded-md border border-rose-100 bg-rose-50 p-4">
              <div className="text-xs uppercase tracking-widest text-rose-700 font-semibold">Failed</div>
              <div className="text-3xl font-bold text-rose-800 mt-1" data-testid="import-failed">{result.failed}</div>
            </div>
          </div>
          {result.errors?.length > 0 && (
            <div className="border border-slate-200 rounded-md max-h-56 overflow-auto">
              <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold px-3 py-2 border-b border-slate-100 bg-slate-50">
                Errors
              </div>
              <ul className="text-sm divide-y divide-slate-100">
                {result.errors.map((e, i) => (
                  <li key={i} className="px-3 py-2 flex justify-between gap-4">
                    <span className="text-slate-500">Row {e.row}</span>
                    <span className="text-slate-800">{e.error}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Btn variant="ghost" onClick={reset}>Import another file</Btn>
        </div>
      )}
    </Modal>
  );
}
