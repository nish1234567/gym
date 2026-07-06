import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { QrCode, Camera, StopCircle } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { Card, Btn, Input, Label, StatusChip } from "@/components/common/ui";
import { fmtDateTime } from "@/lib/format";

export default function QRScanner({ onCheckin }) {
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [manualCode, setManualCode] = useState("");
  const scannerRef = useRef(null);
  const containerId = "ifit-qr-region";

  const start = async () => {
    try {
      const mod = await import("html5-qrcode");
      const Html5Qrcode = mod.Html5Qrcode;
      const inst = new Html5Qrcode(containerId);
      scannerRef.current = inst;
      await inst.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => onScan(decodedText),
        () => {}
      );
      setScanning(true);
    } catch (e) {
      toast.error("Could not start camera. Grant camera permission or use manual code.");
    }
  };

  const stop = async () => {
    try {
      if (scannerRef.current) {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      }
    } catch {}
    scannerRef.current = null;
    setScanning(false);
  };

  useEffect(() => {
    return () => { stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (code) => {
    if (!code) return;
    try {
      const { data } = await api.post("/attendance/qr", { code });
      setLastResult({ ok: true, ...data, at: new Date().toISOString() });
      if (data.already) {
        toast.info(`${data.member.name} already checked in today`);
      } else {
        toast.success(`${data.member.name} checked in`);
      }
      onCheckin?.();
    } catch (e) {
      setLastResult({ ok: false, error: formatApiError(e), at: new Date().toISOString() });
      toast.error(formatApiError(e));
    }
  };

  const onScan = async (code) => {
    // debounce duplicate scans
    if (scannerRef.current?._lastCode === code && Date.now() - (scannerRef.current?._lastAt || 0) < 3000) return;
    if (scannerRef.current) {
      scannerRef.current._lastCode = code;
      scannerRef.current._lastAt = Date.now();
    }
    await submit(code);
  };

  const manualSubmit = async () => {
    if (!manualCode.trim()) return;
    await submit(manualCode.trim());
    setManualCode("");
  };

  return (
    <Card className="p-5" data-testid="qr-scanner-card">
      <div className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-4">
        <QrCode size={16} /> Scan member QR
      </div>
      <div id={containerId} className={`w-full max-w-md mx-auto aspect-square bg-black rounded-lg overflow-hidden ${scanning ? "" : "hidden"}`} />
      {!scanning && (
        <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
          <QrCode size={32} className="text-slate-400 mx-auto mb-3" />
          <div className="text-sm text-slate-600 mb-4">Start the camera to scan a member's QR code.</div>
          <Btn onClick={start} testid="qr-start">
            <Camera size={14} /> Start camera
          </Btn>
        </div>
      )}
      {scanning && (
        <div className="text-center mt-4">
          <Btn variant="ghost" onClick={stop} testid="qr-stop">
            <StopCircle size={14} /> Stop
          </Btn>
        </div>
      )}
      <div className="mt-6 border-t border-slate-200 pt-5">
        <Label>Or paste a code / member ID</Label>
        <div className="flex gap-2 mt-1.5">
          <Input value={manualCode} onChange={setManualCode} placeholder="ifit:… or member id" testid="qr-manual-input" />
          <Btn onClick={manualSubmit} testid="qr-manual-submit">Check-in</Btn>
        </div>
      </div>

      {lastResult && (
        <div className={`mt-5 rounded-md border p-3 text-sm ${lastResult.ok ? "border-emerald-100 bg-emerald-50" : "border-rose-100 bg-rose-50"}`}>
          {lastResult.ok ? (
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-emerald-800">{lastResult.member?.name}</div>
                <div className="text-xs text-emerald-700">{lastResult.member?.phone}</div>
              </div>
              <StatusChip tone={lastResult.already ? "amber" : "green"}>
                {lastResult.already ? "Already in today" : "Checked in"}
              </StatusChip>
            </div>
          ) : (
            <div className="text-rose-800">{lastResult.error}</div>
          )}
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-2">{fmtDateTime(lastResult.at)}</div>
        </div>
      )}
    </Card>
  );
}
