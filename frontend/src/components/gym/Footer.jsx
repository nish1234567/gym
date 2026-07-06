import { Instagram, Youtube, Twitter } from "lucide-react";

export default function Footer({ settings = {} }) {
  return (
    <footer
      data-testid="site-footer"
      className="relative bg-[#0a0a0a] border-t border-zinc-900 pt-20 pb-10"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-zinc-900">
          <div className="lg:col-span-6">
            <div className="font-display text-6xl sm:text-7xl lg:text-9xl uppercase leading-[0.85] text-white">
              {(settings.brand_name || "Iron Vault").split(" ")[0]}
              <br />
              <span className="text-[#FF3B30]">
                {(settings.brand_name || "Iron Vault").split(" ").slice(1).join(" ") || "."}.
              </span>
            </div>
            <p className="mt-6 text-zinc-500 max-w-md leading-relaxed">{settings.footer_tagline}</p>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-4">Site</div>
            <ul className="space-y-3 text-sm">
              <li><a href="#facilities" className="text-zinc-300 hover:text-[#FF3B30]">Facilities</a></li>
              <li><a href="#classes" className="text-zinc-300 hover:text-[#FF3B30]">Classes</a></li>
              <li><a href="#trainers" className="text-zinc-300 hover:text-[#FF3B30]">Trainers</a></li>
              <li><a href="#membership" className="text-zinc-300 hover:text-[#FF3B30]">Membership</a></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-4">Contact</div>
            <ul className="space-y-3 text-sm text-zinc-300">
              <li>{settings.address_line1}</li>
              <li>{settings.address_line2}</li>
              <li>{settings.phone}</li>
              <li>{settings.email}</li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-4">Hours</div>
            <ul className="space-y-3 text-sm text-zinc-300">
              <li>{settings.hours_weekday}</li>
              <li>{settings.hours_weekend}</li>
              <li className="text-[#FF3B30] uppercase tracking-widest text-xs pt-2">24/7 members</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="text-xs text-zinc-600 uppercase tracking-[0.25em]">
            © {new Date().getFullYear()} {settings.brand_name || "Iron Vault"} Gym. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            {[
              { i: Instagram, k: "instagram" },
              { i: Twitter, k: "twitter" },
              { i: Youtube, k: "youtube" },
            ].map(({ i: Icon, k }) => (
              <a
                key={k}
                href="#"
                data-testid={`social-${k}`}
                className="h-10 w-10 inline-flex items-center justify-center border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#FF3B30] hover:bg-[#FF3B30] transition"
                aria-label={k}
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
