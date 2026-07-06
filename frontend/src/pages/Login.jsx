import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Dumbbell } from "lucide-react";
import { Btn, Input, Label } from "@/components/common/ui";

export default function Login() {
  const { user, ready, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (ready && user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Enter email and password");
    setBusy(true);
    const r = await login(email.trim().toLowerCase(), password);
    setBusy(false);
    if (r.ok) {
      toast.success(`Welcome, ${r.user.name}`);
      nav("/dashboard", { replace: true });
    } else {
      toast.error(r.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" data-testid="login-page">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-10">
          <div className="h-10 w-10 rounded-md bg-slate-900 text-white grid place-items-center">
            <Dumbbell size={18} />
          </div>
          <div>
            <div className="font-bold tracking-tight text-slate-900">Iron Fit</div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400">Gym Management</div>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Sign in.</h1>
        <p className="text-sm text-slate-500 mb-8">Access your gym dashboard.</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@gym.com"
              testid="login-email"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              testid="login-password"
            />
          </div>
          <Btn type="submit" disabled={busy} testid="login-submit" className="w-full justify-center">
            {busy && <Loader2 size={14} className="animate-spin" />}
            {busy ? "Signing in…" : "Sign in"}
          </Btn>
        </form>
      </div>
    </div>
  );
}
