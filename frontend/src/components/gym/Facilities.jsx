const items = [
  {
    id: "strength",
    title: "Strength Zone",
    desc: "Rogue racks, calibrated plates, deadlift platforms and Eleiko bars for real lifters.",
    img: "https://images.unsplash.com/photo-1672344048213-76b6e77304bd",
    span: "lg:col-span-7 lg:row-span-2",
    tall: true,
  },
  {
    id: "cardio",
    title: "Cardio Deck",
    desc: "Woodway treadmills · Assault bikes · Concept2 rowers.",
    img: "https://images.unsplash.com/photo-1770513649465-2c60c8039806",
    span: "lg:col-span-5",
  },
  {
    id: "studio",
    title: "Class Studio",
    desc: "HIIT · Boxing · Mobility · Yoga.",
    img: "https://images.pexels.com/photos/3875503/pexels-photo-3875503.jpeg",
    span: "lg:col-span-5",
  },
  {
    id: "recovery",
    title: "Recovery Lounge",
    desc: "Cold plunge · Sauna · Compression boots · Percussion therapy.",
    img: "https://images.unsplash.com/photo-1607962837359-5e7e89f86776",
    span: "lg:col-span-8",
  },
  {
    id: "lockers",
    title: "Locker Rooms",
    desc: "Private lockers, showers, towel service.",
    img: "https://images.pexels.com/photos/4162587/pexels-photo-4162587.jpeg",
    span: "lg:col-span-4",
  },
];

export default function Facilities() {
  return (
    <section
      id="facilities"
      data-testid="facilities-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a]"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Section head */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                01 · The Facility
              </span>
            </div>
            <h2
              data-testid="facilities-title"
              className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-3xl"
            >
              Built for people who
              <br />
              train <span className="text-[#FF3B30]">on purpose.</span>
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Six zones. One mission. Every inch designed around real training
            outcomes — strength, conditioning, recovery, longevity.
          </p>
        </div>

        {/* Tetris grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 lg:auto-rows-[240px]">
          {items.map((it) => (
            <div
              key={it.id}
              data-testid={`facility-card-${it.id}`}
              className={`relative overflow-hidden border border-zinc-800 group cursor-default ${it.span} ${
                it.tall ? "min-h-[500px] lg:min-h-0" : "min-h-[280px]"
              }`}
            >
              <img
                src={it.img}
                alt={it.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative h-full p-6 lg:p-8 flex flex-col justify-end">
                <div className="text-[10px] uppercase tracking-[0.35em] text-[#FF3B30] font-bold mb-2">
                  Zone / {it.id}
                </div>
                <h3 className="font-display text-3xl lg:text-4xl uppercase text-white leading-none">
                  {it.title}
                </h3>
                <p className="mt-3 text-sm text-zinc-300 max-w-md leading-relaxed">
                  {it.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
