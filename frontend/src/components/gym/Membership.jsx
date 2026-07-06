import { Check } from "lucide-react";

const tiers = [
  {
    id: "essential",
    name: "Essential",
    price: "49",
    tag: "Solo lifters",
    perks: [
      "24/7 gym floor access",
      "All zones + locker rooms",
      "1 intro coaching session",
      "App-based workout library",
    ],
    accent: false,
  },
  {
    id: "elite",
    name: "Elite",
    price: "129",
    tag: "Most popular",
    perks: [
      "Everything in Essential",
      "Unlimited group classes",
      "Recovery lounge access",
      "Monthly programming review",
      "Guest passes (2/mo)",
    ],
    accent: true,
  },
  {
    id: "signature",
    name: "Signature",
    price: "289",
    tag: "1-on-1 coaching",
    perks: [
      "Everything in Elite",
      "4x personal training / mo",
      "InBody + biometric tracking",
      "Custom nutrition plan",
      "Priority booking",
    ],
    accent: false,
  },
];

export default function Membership() {
  return (
    <section
      id="membership"
      data-testid="membership-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a] border-t border-zinc-900"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                04 · Membership
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] max-w-3xl">
              Pick your
              <br />
              <span className="text-[#FF3B30]">weight class.</span>
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Flexible monthly plans. No annual lock-ins. Cancel anytime with 30
            days notice.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 border border-zinc-800">
          {tiers.map((t, i) => (
            <div
              key={t.id}
              data-testid={`tier-${t.id}`}
              className={`relative p-8 lg:p-10 ${
                i !== 0 ? "lg:border-l border-zinc-800" : ""
              } ${
                i !== tiers.length - 1 ? "border-b lg:border-b-0 border-zinc-800" : ""
              } ${t.accent ? "bg-[#0e0e0e]" : "bg-[#0a0a0a]"}`}
            >
              {t.accent && (
                <div className="absolute top-0 left-0 h-1 w-full bg-[#FF3B30]" />
              )}
              <div className="text-[10px] uppercase tracking-[0.35em] text-[#FF3B30] font-bold mb-4">
                {t.tag}
              </div>
              <div className="font-display text-5xl lg:text-6xl uppercase text-white leading-none">
                {t.name}
              </div>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-6xl text-white leading-none">
                  ${t.price}
                </span>
                <span className="text-sm text-zinc-500 uppercase tracking-widest">
                  / mo
                </span>
              </div>
              <div className="my-8 h-px bg-zinc-800" />
              <ul className="space-y-3">
                {t.perks.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed">
                    <Check
                      size={16}
                      className={`mt-0.5 shrink-0 ${
                        t.accent ? "text-[#FF3B30]" : "text-zinc-500"
                      }`}
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <a href="#inquiry" className="block mt-10" data-testid={`tier-cta-${t.id}`}>
                <button
                  className={`w-full h-12 uppercase tracking-[0.25em] text-xs font-bold transition border ${
                    t.accent
                      ? "bg-[#FF3B30] hover:bg-[#D32F2F] text-white border-[#FF3B30]"
                      : "bg-transparent hover:bg-white/5 text-white border-zinc-700"
                  }`}
                >
                  Start {t.name}
                </button>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
