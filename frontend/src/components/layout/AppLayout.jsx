import { Outlet, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { toast } from "sonner";
import {
  LayoutDashboard, Users, CalendarCheck, CreditCard, Tag,
  Dumbbell, BarChart3, ShieldCheck, LogOut, Menu, X,
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/members", label: "Members", icon: Users },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/payments", label: "Payments", icon: CreditCard },
  { to: "/plans", label: "Plans", icon: Tag },
  { to: "/trainers", label: "Trainers", icon: Dumbbell },
  { to: "/reports", label: "Reports", icon: BarChart3 },
];
const OWNER_NAV = [{ to: "/users", label: "Users", icon: ShieldCheck }];

export default function AppLayout() {
  const { user, ready, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = useNavigate();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  const items = user.role === "owner" ? [...NAV, ...OWNER_NAV] : NAV;

  const doLogout = async () => {
    await logout();
    toast.success("Signed out");
    nav("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="app-layout">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200 h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-slate-900 text-white grid place-items-center text-xs font-bold">IF</div>
          <span className="font-semibold tracking-tight">Iron Fit</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="h-9 w-9 grid place-items-center border border-slate-200 rounded-md"
          aria-label="menu"
          data-testid="mobile-menu-toggle"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`
            ${mobileOpen ? "block" : "hidden"} lg:block
            fixed lg:sticky top-0 left-0 z-50 lg:z-30
            h-screen w-64 bg-white border-r border-slate-200
            flex flex-col
          `}
        >
          <div className="hidden lg:flex items-center gap-2 h-16 px-6 border-b border-slate-200">
            <div className="h-9 w-9 rounded-md bg-slate-900 text-white grid place-items-center text-sm font-bold">IF</div>
            <div>
              <div className="font-bold tracking-tight text-slate-900">Iron Fit</div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400">Gym OS</div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
            {items.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setMobileOpen(false)}
                data-testid={`nav-${n.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 h-10 px-3 rounded-md text-sm transition ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                <n.icon size={16} />
                <span className="font-medium">{n.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-3 border-t border-slate-200">
            <div className="px-3 py-2">
              <div className="text-sm font-semibold text-slate-900 truncate">{user.name}</div>
              <div className="text-xs text-slate-500 truncate">{user.email}</div>
              <div className="mt-1 chip bg-slate-100 text-slate-700">{user.role}</div>
            </div>
            <button
              onClick={doLogout}
              data-testid="logout-btn"
              className="w-full mt-2 flex items-center justify-center gap-2 h-9 rounded-md border border-slate-200 text-sm text-slate-700 hover:bg-slate-50"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </aside>

        {mobileOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/30 z-40"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Content */}
        <main className="flex-1 min-w-0">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6 lg:py-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
