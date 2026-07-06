import CrudList from "./CrudList";

export default function TiersPage() {
  return (
    <CrudList
      slug="tiers"
      eyebrow="Content · 04"
      title="Membership tiers."
      description="Pricing plans shown on the homepage."
      emptyItem={{ name: "", tag: "", price: "", perks: [""], highlight: false, order: 100 }}
      fields={[
        { key: "name", label: "Tier name", placeholder: "Elite" },
        { key: "tag", label: "Tag / tagline", placeholder: "Most popular" },
        { key: "price", label: "Price (number only, e.g. 129)", placeholder: "129" },
        { key: "order", label: "Display order", type: "number" },
        { key: "highlight", label: "Highlight this tier (accent bar)", type: "checkbox" },
        { key: "perks", label: "Perks", type: "perks" },
      ]}
      renderPreview={(it) => (
        <div className="flex items-center gap-6">
          <div className="font-display text-3xl uppercase text-[#FF3B30] w-24 shrink-0">${it.price}</div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg uppercase truncate">
              {it.name} {it.highlight && <span className="text-[10px] tracking-[0.3em] text-[#FF3B30] ml-2">HIGHLIGHT</span>}
            </div>
            <div className="text-xs text-zinc-500 truncate">
              {it.tag} · {(it.perks || []).length} perks
            </div>
          </div>
        </div>
      )}
    />
  );
}
