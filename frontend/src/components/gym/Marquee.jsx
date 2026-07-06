const words = [
  "Strength",
  "Discipline",
  "Grit",
  "Recovery",
  "Power",
  "Focus",
  "Sweat",
  "Progress",
];

export default function Marquee() {
  return (
    <div
      data-testid="marquee-strip"
      className="border-y border-zinc-900 bg-[#0a0a0a] overflow-hidden py-6"
    >
      <div className="flex whitespace-nowrap animate-marquee">
        {[...Array(2)].map((_, ii) => (
          <div key={ii} className="flex items-center shrink-0">
            {words.map((w, i) => (
              <span key={`${ii}-${i}`} className="flex items-center">
                <span className="font-display text-4xl sm:text-5xl uppercase tracking-wider text-white px-8">
                  {w}
                </span>
                <span className="text-[#FF3B30] font-display text-4xl sm:text-5xl">
                  /
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
