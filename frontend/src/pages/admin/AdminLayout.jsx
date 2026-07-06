import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard, Settings, Building2, CalendarDays, Users, Ticket,
  Quote, ImageIcon, Inbox, ShieldCheck, LogOut, ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/settings", label: "Site Settings", icon: Settings },
  { to: "/admin/facilities", label: "Facilities", icon: Building2 },
  { to: "/admin/classes", label: "Classes", icon: CalendarDays },
  { to: "/admin/trainers", label: "Trainers", icon: Users },
  { to: "/admin/tiers", label: "Membership", icon: Ticket },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/media", label: "Media Library", icon: ImageIcon },
  { to: "/admin/inquiries", label: "Inquiries", icon: Inbox },
];

const superLinks = [{ to: "/admin/users", label: "Admin Users", icon: ShieldCheck }];

export default function AdminLayout() {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="font-display uppercase tracking-widest text-zinc-500">Loading…</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-900 bg-[#0a0a0a] flex flex-col sticky top-0 h-screen">
        <div className="px-6 h-20 border-b border-zinc-900 flex items-center gap-2">
          <span className="inline-flex items-center justify-center h-9 w-9 bg-[#FF3B30] text-white font-display text-2xl leading-none pt-1">IV</span>
          <div>
            <div className="font-display text-xl tracking-wider leading-none">IRON VAULT</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mt-1">Control Panel</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          {links.map((l) => (
            <NavItem key={l.to} {...l} />
          ))}
          {user.role === "superadmin" && (
            <>
              <div className="px-6 mt-6 mb-2 text-[10px] uppercase tracking-[0.3em] text-zinc-600">Superadmin</div>
              {superLinks.map((l) => (
                <NavItem key={l.to} {...l} />
              ))}
            </>
          )}
        </nav>

        <div className="px-4 py-4 border-t border-zinc-900 space-y-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center gap-2 text-xs uppercase tracking-widest text-zinc-400 hover:text-white px-2 py-2"
            data-testid="admin-view-site"
          >
            <ExternalLink size={14} /> View site
          </a>
          <div className="px-2 space-y-1">
            <div className="text-xs text-white truncate">{user.name}</div>
            <div className="text-[10px] uppercase tracking-widest text-[#FF3B30]">{user.role}</div>
            <div className="text-[10px] text-zinc-500 truncate">{user.email}</div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="admin-logout"
            className="w-full inline-flex items-center justify-center gap-2 border border-zinc-800 hover:border-[#FF3B30] hover:bg-[#FF3B30] transition h-10 text-xs uppercase tracking-widest text-white"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-[1400px] mx-auto px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function NavItem({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className={({ isActive }) =>
        `flex items-center gap-3 px-6 h-11 text-sm uppercase tracking-widest transition border-l-2 ${
          isActive
            ? "text-white border-[#FF3B30] bg-[#FF3B30]/5"
            : "text-zinc-500 border-transparent hover:text-white hover:bg-white/5"
        }`
      }
    >
      <Icon size={16} />
      <span className="text-xs">{label}</span>
    </NavLink>
  );
}
