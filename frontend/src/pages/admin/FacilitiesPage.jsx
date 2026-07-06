import CrudList from "./CrudList";
import { mediaUrl } from "@/lib/api";

export default function FacilitiesPage() {
  return (
    <CrudList
      slug="facilities"
      eyebrow="Content · 01"
      title="Facilities."
      description="Manage the gym facility zones displayed on the homepage."
      emptyItem={{ name: "", description: "", image_url: "", order: 100, span: "lg:col-span-6", tall: false }}
      fields={[
        { key: "name", label: "Name", placeholder: "Strength Zone" },
        { key: "order", label: "Display order", type: "number" },
        { key: "description", label: "Description", type: "textarea", rows: 3 },
        { key: "image_url", label: "Image", type: "image" },
        { key: "span", label: "Grid span (lg:col-span-4 / 5 / 7 / 8)", placeholder: "lg:col-span-6" },
        { key: "tall", label: "Tall (double height)", type: "checkbox" },
      ]}
      renderPreview={(it) => (
        <div className="flex items-center gap-4">
          <div className="w-16 h-12 bg-[#0a0a0a] border border-zinc-800 overflow-hidden shrink-0">
            {it.image_url && <img src={mediaUrl(it.image_url)} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg uppercase truncate">{it.name}</div>
            <div className="text-xs text-zinc-500 truncate">{it.description}</div>
          </div>
        </div>
      )}
    />
  );
}
