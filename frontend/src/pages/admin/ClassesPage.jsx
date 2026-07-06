import CrudList from "./CrudList";

export default function ClassesPage() {
  return (
    <CrudList
      slug="classes"
      eyebrow="Content · 02"
      title="Classes."
      description="Weekly programs shown on the homepage schedule list."
      emptyItem={{ number: "", name: "", schedule: "", duration: "60 min", tag: "Strength", order: 100 }}
      fields={[
        { key: "number", label: "Number (01, 02…)", placeholder: "07" },
        { key: "name", label: "Name", placeholder: "Iron Strength" },
        { key: "schedule", label: "Schedule", placeholder: "Mon · Wed · Fri · 06:00" },
        { key: "duration", label: "Duration", placeholder: "60 min" },
        { key: "tag", label: "Tag", placeholder: "Strength" },
        { key: "order", label: "Display order", type: "number" },
      ]}
      renderPreview={(it) => (
        <div className="flex items-center gap-6">
          <span className="font-display text-xl text-[#FF3B30]">{it.number}</span>
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg uppercase truncate">{it.name}</div>
            <div className="text-xs text-zinc-500 truncate">{it.schedule} · {it.duration} · {it.tag}</div>
          </div>
        </div>
      )}
    />
  );
}
