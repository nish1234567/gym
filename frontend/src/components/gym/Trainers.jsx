const trainers = [
  {
    name: "Marcus Vale",
    role: "Head Strength Coach",
    creds: "CSCS · 12 yr",
    img: "https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg",
  },
  {
    name: "Ines Kovač",
    role: "Conditioning Lead",
    creds: "NASM · 9 yr",
    img: "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg",
  },
  {
    name: "David Otieno",
    role: "Boxing & Combat",
    creds: "Pro · 15 yr",
    img: "https://images.pexels.com/photos/4753996/pexels-photo-4753996.jpeg",
  },
  {
    name: "Sana Ahmed",
    role: "Mobility & Yoga",
    creds: "E-RYT 500",
    img: "https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg",
  },
];

export default function Trainers() {
  return (
    <section
      id="trainers"
      data-testid="trainers-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a] border-t border-zinc-900"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                03 · The Coaches
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-3xl">
              Real coaches.
              <br />
              <span className="text-[#FF3B30]">Real</span> credentials.
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Not influencers with a laptop. Certified coaches with decades of
            competitive and rehab experience under real barbells.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {trainers.map((t) => (
            <div
              key={t.name}
              data-testid={`trainer-card-${t.name.split(" ")[0].toLowerCase()}`}
              className="trainer-card border border-zinc-800 bg-[#0d0d0d] group"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img
                  src={t.img}
                  alt={t.name}
                  className="trainer-img absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                  {t.creds}
                </div>
              </div>
              <div className="p-5 border-t border-zinc-800">
                <div className="font-display text-2xl uppercase text-white leading-none">
                  {t.name}
                </div>
                <div className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">
                  {t.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
