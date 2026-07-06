import { mediaUrl } from "@/lib/api";

export default function Facilities({ items = [] }) {
  const list = items;
  return (
    <section
      id="facilities"
      data-testid="facilities-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a]"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                01 · The Facility
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-3xl">
              Built for people who
              <br />
              train <span className="text-[#FF3B30]">on purpose.</span>
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Every zone designed around real training outcomes — strength, conditioning, recovery, longevity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 lg:auto-rows-[240px]">
          {list.map((it) => (
            <div
              key={it.id}
              data-testid={`facility-card-${it.id}`}
              className={`relative overflow-hidden border border-zinc-800 group ${it.span || "lg:col-span-6"} ${
                it.tall ? "min-h-[500px] lg:min-h-0" : "min-h-[280px]"
              }`}
            >
              {it.image_url && (
                <img
                  src={mediaUrl(it.image_url)}
                  alt={it.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative h-full p-6 lg:p-8 flex flex-col justify-end">
                <div className="text-[10px] uppercase tracking-[0.35em] text-[#FF3B30] font-bold mb-2">
                  Zone
                </div>
                <h3 className="font-display text-3xl lg:text-4xl uppercase text-white leading-none">
                  {it.name}
                </h3>
                <p className="mt-3 text-sm text-zinc-300 max-w-md leading-relaxed">
                  {it.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
