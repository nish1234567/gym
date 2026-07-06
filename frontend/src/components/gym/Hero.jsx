import { ArrowRight } from "lucide-react";
import { mediaUrl } from "@/lib/api";

export default function Hero({ settings }) {
  const bg = mediaUrl(settings.hero_image_url);
  return (
    <section
      id="top"
      data-testid="hero-section"
      className="relative min-h-screen w-full overflow-hidden"
    >
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${bg}")` }} />
      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/40" />
      <div className="absolute inset-0 grain" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 pt-40 pb-24 min-h-screen flex flex-col justify-end">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-px w-10 bg-[#FF3B30]" />
          <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
            {settings.hero_eyebrow}
          </span>
        </div>

        <h1
          data-testid="hero-title"
          className="font-display text-6xl sm:text-7xl lg:text-[9rem] leading-[0.85] uppercase text-white max-w-5xl"
        >
          {settings.hero_title_1}
          <br />
          <span className="text-[#FF3B30]">{settings.hero_title_2}</span> {settings.hero_title_3}
        </h1>

        <p
          data-testid="hero-subtitle"
          className="mt-8 max-w-xl text-zinc-300 text-base sm:text-lg leading-relaxed tracking-wide"
        >
          {settings.hero_subtitle}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <a href="#inquiry" data-testid="hero-cta-primary">
            <button className="group inline-flex items-center gap-3 bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-[0.2em] text-sm font-bold px-8 py-4 border border-[#FF3B30] transition">
              Book a free tour
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          </a>
          <a href="#facilities" data-testid="hero-cta-secondary">
            <button className="inline-flex items-center gap-3 bg-transparent hover:bg-white/5 text-white uppercase tracking-[0.2em] text-sm font-bold px-8 py-4 border border-zinc-700 transition">
              Explore facility
            </button>
          </a>
        </div>

        <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-y-8 gap-x-8 border-t border-zinc-800 pt-10 max-w-4xl">
          {[
            { k: settings.stat_area, v: "Sq. Ft. Facility" },
            { k: settings.stat_classes, v: "Weekly Classes" },
            { k: settings.stat_coaches, v: "Elite Coaches" },
            { k: settings.stat_hours, v: "Member Access" },
          ].map((s) => (
            <div key={s.v} data-testid={`hero-stat-${s.v.split(" ")[0].toLowerCase()}`}>
              <div className="font-display text-4xl sm:text-5xl text-white leading-none">{s.k}</div>
              <div className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
