import CrudList from "./CrudList";

export default function TestimonialsPage() {
  return (
    <CrudList
      slug="testimonials"
      eyebrow="Content · 05"
      title="Testimonials."
      description="Member quotes displayed on the homepage."
      emptyItem={{ quote: "", name: "", role: "", order: 100 }}
      fields={[
        { key: "quote", label: "Quote", type: "textarea", rows: 4 },
        { key: "name", label: "Member name", placeholder: "Priya S." },
        { key: "role", label: "Meta (e.g. Member · 2 yrs)", placeholder: "Member · 2 yrs" },
        { key: "order", label: "Display order", type: "number" },
      ]}
      renderPreview={(it) => (
        <div>
          <div className="text-sm text-zinc-300 line-clamp-2">&ldquo;{it.quote}&rdquo;</div>
          <div className="mt-2 text-xs text-zinc-500 uppercase tracking-widest">{it.name} · {it.role}</div>
        </div>
      )}
    />
  );
}
