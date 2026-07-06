import CrudList from "./CrudList";
import { mediaUrl } from "@/lib/api";

export default function TrainersPage() {
  return (
    <CrudList
      slug="trainers"
      eyebrow="Content · 03"
      title="Trainers."
      description="Add, edit or remove the coaching team."
      emptyItem={{ name: "", role: "", credentials: "", image_url: "", order: 100 }}
      fields={[
        { key: "name", label: "Full name" },
        { key: "role", label: "Role", placeholder: "Head Strength Coach" },
        { key: "credentials", label: "Credentials", placeholder: "CSCS · 12 yr" },
        { key: "order", label: "Display order", type: "number" },
        { key: "image_url", label: "Photo", type: "image" },
      ]}
      renderPreview={(it) => (
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#0a0a0a] border border-zinc-800 overflow-hidden shrink-0">
            {it.image_url && <img src={mediaUrl(it.image_url)} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg uppercase truncate">{it.name}</div>
            <div className="text-xs text-zinc-500 truncate">{it.role} · {it.credentials}</div>
          </div>
        </div>
      )}
    />
  );
}
