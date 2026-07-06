import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useNavigate, Navigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function AdminLogin() {
  const { user, ready, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (ready && user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Enter email and password");
    setBusy(true);
    const r = await login(email.trim().toLowerCase(), password);
    setBusy(false);
    if (r.ok) {
      toast.success(`Welcome, ${r.user.name}`);
      nav("/admin", { replace: true });
    } else {
      toast.error(r.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-6" data-testid="admin-login">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 mb-10">
          <span className="inline-flex items-center justify-center h-9 w-9 bg-[#FF3B30] text-white font-display text-2xl leading-none pt-1">IV</span>
          <span className="font-display text-2xl tracking-wider">IRON VAULT</span>
        </Link>

        <div className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#FF3B30] font-bold">Control Panel</div>
        <h1 className="font-display text-5xl uppercase leading-none mb-8">Sign in.</h1>

        <form onSubmit={submit} className="space-y-5 border border-zinc-800 bg-[#0d0d0d] p-8">
          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="login-email"
              className="w-full h-12 bg-[#0a0a0a] border border-zinc-800 px-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF3B30]"
              placeholder="admin@ironvault.gym"
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              data-testid="login-password"
              className="w-full h-12 bg-[#0a0a0a] border border-zinc-800 px-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF3B30]"
              placeholder="••••••••"
            />
          </Field>
          <button
            type="submit"
            disabled={busy}
            data-testid="login-submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-[0.25em] text-xs font-bold h-12 disabled:opacity-60"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : null}
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-xs text-zinc-600">
          Access restricted. Contact your gym administrator for credentials.
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">{label}</div>
      {children}
    </label>
  );
}
