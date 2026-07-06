import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PageHeader, Card } from "@/components/admin/ui";
import { Building2, CalendarDays, Users, Ticket, Quote, Inbox, ImageIcon } from "lucide-react";

const TILES = [
  { key: "facilities", label: "Facilities", icon: Building2, to: "/admin/facilities" },
  { key: "classes", label: "Classes", icon: CalendarDays, to: "/admin/classes" },
  { key: "trainers", label: "Trainers", icon: Users, to: "/admin/trainers" },
  { key: "tiers", label: "Tiers", icon: Ticket, to: "/admin/tiers" },
  { key: "testimonials", label: "Testimonials", icon: Quote, to: "/admin/testimonials" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({});
  const [inqCount, setInqCount] = useState(0);
  const [mediaCount, setMediaCount] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const [{ data }, { data: inq }, { data: med }] = await Promise.all([
          api.get("/content/all"),
          api.get("/admin/inquiries").catch(() => ({ data: [] })),
          api.get("/admin/media").catch(() => ({ data: [] })),
        ]);
        setCounts({
          facilities: data.facilities?.length || 0,
          classes: data.classes?.length || 0,
          trainers: data.trainers?.length || 0,
          tiers: data.tiers?.length || 0,
          testimonials: data.testimonials?.length || 0,
        });
        setInqCount(inq.length || 0);
        setMediaCount(med.length || 0);
      } catch {
        // ignore
      }
    })();
  }, []);

  const newInq = 0; // placeholder; the actual count needs .status==='new'

  return (
    <div data-testid="dashboard">
      <PageHeader
        eyebrow={`Signed in · ${user?.role}`}
        title={`Welcome, ${user?.name?.split(" ")[0] || "Admin"}.`}
        description="Manage your gym website content in real time. All changes go live immediately."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <Link to="/admin/inquiries" data-testid="tile-inquiries">
          <Card className="hover:border-[#FF3B30] transition cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-[#FF3B30] font-bold">Leads</div>
                <div className="font-display text-6xl mt-2 leading-none">{inqCount}</div>
                <div className="text-xs text-zinc-500 mt-2">Inquiries received</div>
              </div>
              <Inbox size={40} className="text-zinc-800" />
            </div>
          </Card>
        </Link>
        <Link to="/admin/media">
          <Card className="hover:border-[#FF3B30] transition cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold">Media</div>
                <div className="font-display text-6xl mt-2 leading-none">{mediaCount}</div>
                <div className="text-xs text-zinc-500 mt-2">Uploaded images</div>
              </div>
              <ImageIcon size={40} className="text-zinc-800" />
            </div>
          </Card>
        </Link>
        <Link to="/admin/settings">
          <Card className="hover:border-[#FF3B30] transition cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold">Site</div>
                <div className="font-display text-3xl mt-2 leading-none">Settings</div>
                <div className="text-xs text-zinc-500 mt-2">Hero, contact, footer</div>
              </div>
              <span className="font-display text-6xl text-zinc-800">→</span>
            </div>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {TILES.map((t) => (
          <Link key={t.key} to={t.to} data-testid={`tile-${t.key}`}>
            <Card className="hover:border-[#FF3B30] transition cursor-pointer">
              <t.icon size={20} className="text-[#FF3B30] mb-3" />
              <div className="text-[10px] uppercase tracking-widest text-zinc-500">{t.label}</div>
              <div className="font-display text-4xl mt-1 leading-none">{counts[t.key] || 0}</div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
