import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";
import Modal from "@/components/common/Modal";
import { Btn } from "@/components/common/ui";
import { Download, Printer } from "lucide-react";

export default function MemberQRModal({ open, onClose, member }) {
  const [imgSrc, setImgSrc] = useState("");

  useEffect(() => {
    if (!open || !member) {
      setImgSrc("");
      return;
    }
    const token = localStorage.getItem("if_token");
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/members/${member.id}/qr`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const blob = await res.blob();
        setImgSrc(URL.createObjectURL(blob));
      } catch {}
    })();
  }, [open, member]);

  const download = () => {
    if (!imgSrc || !member) return;
    const a = document.createElement("a");
    a.href = imgSrc;
    a.download = `qr-${member.name.replace(/\s+/g, "-")}.png`;
    a.click();
  };

  const print = () => {
    if (!imgSrc) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html><head><title>${member.name} QR</title>
      <style>body{font-family:sans-serif;text-align:center;padding:40px}
      h1{font-size:24px;margin:0 0 8px} p{color:#666;margin:0 0 32px}
      img{width:320px;height:320px}</style></head>
      <body onload="window.print()">
        <h1>${member.name}</h1>
        <p>${member.phone || ""}</p>
        <img src="${imgSrc}" />
        <p style="margin-top:32px;color:#999;font-size:12px">Iron Fit · Scan at reception</p>
      </body></html>`);
    w.document.close();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? `QR code · ${member.name}` : ""}
      testid="qr-modal"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>Close</Btn>
          <Btn variant="ghost" onClick={print}><Printer size={14} /> Print</Btn>
          <Btn onClick={download} testid="qr-download"><Download size={14} /> Download</Btn>
        </>
      }
    >
      {member && (
        <div className="flex flex-col items-center py-4">
          <div className="w-64 h-64 bg-white border border-slate-200 rounded-lg grid place-items-center overflow-hidden">
            {imgSrc ? <img src={imgSrc} alt="QR" className="w-full h-full" /> : <div className="text-sm text-slate-500">Generating…</div>}
          </div>
          <div className="mt-4 text-center">
            <div className="font-semibold text-slate-900">{member.name}</div>
            <div className="text-xs text-slate-500 mt-1">{member.phone}</div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400 mt-3">
              Print & stick to their card — scan at reception to check in.
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
