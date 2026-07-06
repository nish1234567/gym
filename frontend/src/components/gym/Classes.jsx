export default function Classes({ items = [] }) {
  return (
    <section
      id="classes"
      data-testid="classes-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a] border-t border-zinc-900"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                02 · Weekly Programs
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-3xl">
              Show up.
              <br />
              <span className="text-[#FF3B30]">Get coached.</span> Progress.
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Small class sizes, real programming, actual coaching — not counting reps on a Bluetooth speaker.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          <div className="lg:col-span-8 border border-zinc-800">
            {items.map((c, i) => (
              <div
                key={c.id}
                data-testid={`class-row-${c.number}`}
                className={`grid grid-cols-12 items-center px-6 lg:px-8 py-6 lg:py-7 group hover:bg-[#141414] transition ${
                  i !== items.length - 1 ? "border-b border-zinc-800" : ""
                }`}
              >
                <div className="col-span-2 lg:col-span-1 font-display text-2xl text-zinc-600 group-hover:text-[#FF3B30] transition">
                  {c.number}
                </div>
                <div className="col-span-10 lg:col-span-5">
                  <div className="font-display text-2xl lg:text-3xl uppercase text-white leading-none">
                    {c.name}
                  </div>
                  <div className="text-xs uppercase tracking-[0.25em] text-zinc-500 mt-2">{c.tag}</div>
                </div>
                <div className="hidden lg:block lg:col-span-4 text-sm text-zinc-400 tracking-wide">{c.schedule}</div>
                <div className="hidden lg:block lg:col-span-2 text-sm text-zinc-400 tracking-wide text-right">{c.duration}</div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 relative min-h-[400px] lg:min-h-0 border border-zinc-800 lg:border-l-0 overflow-hidden">
            <img
              src="https://images.pexels.com/photos/3875503/pexels-photo-3875503.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Class studio"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="relative h-full p-8 flex flex-col justify-end">
              <div className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold mb-2">Featured</div>
              <div className="font-display text-3xl lg:text-4xl uppercase text-white leading-none">
                Small classes
                <br />
                real coaching.
              </div>
              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                Capped at 12 members per class. Every rep watched.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
