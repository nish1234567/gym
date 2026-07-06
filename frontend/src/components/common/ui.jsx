import { Search, X } from "lucide-react";

export function PageHeader({ title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "", ...rest }) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Btn({ children, onClick, disabled, testid, type = "button", variant = "primary", className = "", size = "md" }) {
  const styles = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 border border-slate-900",
    ghost: "border border-slate-200 text-slate-700 hover:bg-slate-50",
    danger: "bg-rose-600 text-white hover:bg-rose-700 border border-rose-600",
    subtle: "bg-slate-100 text-slate-800 hover:bg-slate-200 border border-transparent",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-sm" };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={testid}
      className={`inline-flex items-center gap-2 font-medium rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Input({ value, onChange, placeholder, type = "text", testid, className = "", disabled }) {
  return (
    <input
      type={type}
      value={value ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      data-testid={testid}
      disabled={disabled}
      className={`w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 disabled:bg-slate-50 ${className}`}
    />
  );
}

export function Textarea({ value, onChange, placeholder, testid, rows = 3, className = "" }) {
  return (
    <textarea
      value={value ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      data-testid={testid}
      className={`w-full px-3 py-2 rounded-md border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 ${className}`}
    />
  );
}

export function Label({ children, htmlFor, required }) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700 mb-1.5">
      {children}
      {required && <span className="text-rose-600 ml-0.5">*</span>}
    </label>
  );
}

export function Select({ value, onChange, options, placeholder = "Select…", testid, className = "" }) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      data-testid={testid}
      className={`w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 ${className}`}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function SearchBar({ value, onChange, placeholder = "Search…", testid }) {
  return (
    <div className="relative w-full max-w-sm">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        data-testid={testid}
        className="w-full h-10 pl-9 pr-9 rounded-md border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
      />
      {value && (
        <button
          onClick={() => onChange?.("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          aria-label="clear"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "slate", testid }) {
  const tones = {
    slate: "text-slate-900",
    green: "text-emerald-600",
    amber: "text-amber-600",
    red: "text-rose-600",
    blue: "text-sky-600",
  };
  return (
    <Card className="p-5" data-testid={testid}>
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">{label}</div>
        {Icon && <Icon size={16} className="text-slate-400" />}
      </div>
      <div className={`text-3xl font-bold tracking-tight mt-2 ${tones[tone]}`}>{value}</div>
    </Card>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <Card className="p-10 text-center">
      <div className="text-sm text-slate-500 mb-1 font-medium">{title}</div>
      {description && <div className="text-xs text-slate-400 mb-4">{description}</div>}
      {action}
    </Card>
  );
}

export function StatusChip({ tone = "slate", children }) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
    gray: "bg-slate-100 text-slate-700",
    blue: "bg-sky-50 text-sky-700",
  };
  return <span className={`chip ${tones[tone] || tones.slate}`}>{children}</span>;
}
