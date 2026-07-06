export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex items-end justify-between gap-6 mb-10">
      <div>
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#FF3B30] font-bold mb-3">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-5xl uppercase leading-none">{title}</h1>
        {description && <p className="mt-3 text-zinc-400 text-sm max-w-2xl">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function TextInput({ label, value, onChange, placeholder, type = "text", testid }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">{label}</div>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        data-testid={testid}
        className="w-full h-11 bg-[#0a0a0a] border border-zinc-800 px-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF3B30]"
      />
    </label>
  );
}

export function TextArea({ label, value, onChange, rows = 4, testid }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">{label}</div>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        data-testid={testid}
        className="w-full bg-[#0a0a0a] border border-zinc-800 p-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF3B30]"
      />
    </label>
  );
}

export function PrimaryButton({ children, onClick, disabled, testid, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={testid}
      className="inline-flex items-center gap-2 bg-[#FF3B30] hover:bg-[#D32F2F] text-white uppercase tracking-[0.25em] text-xs font-bold h-11 px-6 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick, disabled, testid, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={testid}
      className={`inline-flex items-center gap-2 border border-zinc-700 hover:bg-white/5 text-white uppercase tracking-[0.25em] text-xs font-bold h-11 px-6 disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "", ...rest }) {
  return (
    <div className={`border border-zinc-800 bg-[#0d0d0d] p-6 ${className}`} {...rest}>{children}</div>
  );
}
