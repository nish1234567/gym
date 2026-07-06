import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "#facilities", label: "Facilities" },
  { href: "#classes", label: "Classes" },
  { href: "#trainers", label: "Trainers" },
  { href: "#membership", label: "Membership" },
  { href: "#inquiry", label: "Contact" },
];

export default function Nav({ scrolled, brand = "Iron Vault" }) {
  const [open, setOpen] = useState(false);
  const brandUpper = brand.toUpperCase().replace(" ", "\u00A0");

  return (
    <header
      data-testid="site-nav"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0a0a0a]/90 backdrop-blur-md border-b border-zinc-900"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <a
          href="#top"
          data-testid="nav-logo"
          className="flex items-center gap-2 group"
        >
          <span className="inline-flex items-center justify-center h-9 w-9 bg-[#FF3B30] text-white font-display text-2xl leading-none pt-1">
            IV
          </span>
          <span className="font-display text-2xl tracking-wider text-white group-hover:text-[#FF3B30] transition">
            {brandUpper}
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {links.map((l) => (
            <a
              key={l.href}
              data-testid={`nav-link-${l.label.toLowerCase()}`}
              href={l.href}
              className="text-xs uppercase tracking-[0.25em] text-zinc-300 hover:text-white link-underline"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:block">
          <a href="#inquiry" data-testid="nav-cta-book">
            <Button className="rounded-none bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-widest text-xs font-bold border border-[#FF3B30] px-6 h-10">
              Book Visit
            </Button>
          </a>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden text-white p-2 border border-zinc-800"
          data-testid="nav-mobile-toggle"
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#0a0a0a] border-t border-zinc-900" data-testid="mobile-menu">
          <div className="px-6 py-6 flex flex-col gap-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-sm uppercase tracking-[0.25em] text-zinc-300 hover:text-white py-1"
                data-testid={`mobile-nav-${l.label.toLowerCase()}`}
              >
                {l.label}
              </a>
            ))}
            <a href="#inquiry" onClick={() => setOpen(false)}>
              <Button className="w-full rounded-none bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-widest text-xs font-bold">
                Book Visit
              </Button>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
