const quotes = [
  {
    q: "Iron Vault ruined every other gym for me. The coaching is on another level — 6 months in and I hit a 180kg deadlift.",
    n: "Priya S.",
    r: "Member · 2 yrs",
  },
  {
    q: "It's a real gym for people who actually train. No selfie stations, no fluff. Just plates, coaches, and pressure.",
    n: "Andres L.",
    r: "Member · 3 yrs",
  },
  {
    q: "The recovery lounge alone is worth the membership. Sauna, cold plunge, boots — I've never felt better at 42.",
    n: "Meera K.",
    r: "Member · 1 yr",
  },
];

export default function Testimonials() {
  return (
    <section
      data-testid="testimonials-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a] border-t border-zinc-900"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-10 bg-[#FF3B30]" />
            <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
              05 · Voices
            </span>
          </div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-4xl">
            Members don&apos;t
            <br />
            hold <span className="text-[#FF3B30]">back.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border border-zinc-800">
          {quotes.map((qq, i) => (
            <div
              key={qq.n}
              data-testid={`testimonial-${i}`}
              className={`p-8 lg:p-10 bg-[#0d0d0d] ${
                i !== 0 ? "lg:border-l border-zinc-800" : ""
              } ${
                i !== quotes.length - 1 ? "border-b lg:border-b-0 border-zinc-800" : ""
              }`}
            >
              <div className="font-display text-6xl text-[#FF3B30] leading-none">
                &ldquo;
              </div>
              <p className="mt-4 text-lg text-zinc-200 leading-relaxed">
                {qq.q}
              </p>
              <div className="mt-8 pt-6 border-t border-zinc-800">
                <div className="font-display text-xl uppercase text-white leading-none">
                  {qq.n}
                </div>
                <div className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">
                  {qq.r}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
