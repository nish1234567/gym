const classes = [
  { n: "01", name: "Iron Strength", time: "Mon · Wed · Fri · 06:00", dur: "60 min", tag: "Strength" },
  { n: "02", name: "Metcon HIIT", time: "Tue · Thu · 07:00", dur: "45 min", tag: "Conditioning" },
  { n: "03", name: "Boxing Fundamentals", time: "Mon · Thu · 18:30", dur: "60 min", tag: "Combat" },
  { n: "04", name: "Mobility & Yoga", time: "Wed · Sun · 08:00", dur: "50 min", tag: "Recovery" },
  { n: "05", name: "Power Sprint", time: "Sat · 09:00", dur: "40 min", tag: "Cardio" },
  { n: "06", name: "Olympic Lifting", time: "Tue · Sat · 17:00", dur: "75 min", tag: "Strength" },
];

export default function Classes() {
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
            40+ group sessions every week. Small class sizes, real programming,
            actual coaching — not counting reps on a Bluetooth speaker.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left: class list */}
          <div className="lg:col-span-8 border border-zinc-800">
            {classes.map((c, i) => (
              <div
                key={c.n}
                data-testid={`class-row-${c.n}`}
                className={`grid grid-cols-12 items-center px-6 lg:px-8 py-6 lg:py-7 group hover:bg-[#141414] transition cursor-default ${
                  i !== classes.length - 1 ? "border-b border-zinc-800" : ""
                }`}
              >
                <div className="col-span-2 lg:col-span-1 font-display text-2xl text-zinc-600 group-hover:text-[#FF3B30] transition">
                  {c.n}
                </div>
                <div className="col-span-10 lg:col-span-5">
                  <div className="font-display text-2xl lg:text-3xl uppercase text-white leading-none">
                    {c.name}
                  </div>
                  <div className="text-xs uppercase tracking-[0.25em] text-zinc-500 mt-2">
                    {c.tag}
                  </div>
                </div>
                <div className="hidden lg:block lg:col-span-4 text-sm text-zinc-400 tracking-wide">
                  {c.time}
                </div>
                <div className="hidden lg:block lg:col-span-2 text-sm text-zinc-400 tracking-wide text-right">
                  {c.dur}
                </div>
              </div>
            ))}
          </div>

          {/* Right: featured image */}
          <div className="lg:col-span-4 relative min-h-[400px] lg:min-h-0 border border-zinc-800 lg:border-l-0 overflow-hidden">
            <img
              src="https://images.pexels.com/photos/3875503/pexels-photo-3875503.jpeg"
              alt="Class studio"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="relative h-full p-8 flex flex-col justify-end">
              <div className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold mb-2">
                Featured
              </div>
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
