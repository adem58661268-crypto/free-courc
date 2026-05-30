import type { ReactNode } from "react";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${props.className || ""}`}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${props.className || ""}`}
    />
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "soft" | "success";
};
export function Btn({ variant = "primary", className = "", ...props }: BtnProps) {
  const styles: Record<string, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-200",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
    soft: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-black text-slate-900">{title}</h2>
        {desc && <p className="mt-1 text-sm text-slate-500">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/** Editor for an array of strings (list items, summary, actions...). */
export function StringListEditor({
  items,
  onChange,
  placeholder = "أدخل النص...",
  addLabel = "إضافة عنصر",
}: {
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  const move = (from: number, to: number) => {
    const copy = [...items];
    const [m] = copy.splice(from, 1);
    copy.splice(to, 0, m);
    onChange(copy);
  };

  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
          <div className="pt-1">
            <OrderControls index={i} total={items.length} onMove={move} />
          </div>
          <TextArea
            rows={1}
            value={it}
            placeholder={placeholder}
            onChange={(e) => {
              const copy = [...items];
              copy[i] = e.target.value;
              onChange(copy);
            }}
            className="min-h-[42px] flex-1"
          />
          <Btn
            variant="danger"
            className="!px-2.5 !py-2"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            title="حذف"
          >
            🗑
          </Btn>
        </div>
      ))}
      <Btn variant="soft" onClick={() => onChange([...items, ""])}>
        + {addLabel}
      </Btn>
    </div>
  );
}

export function ConfirmButton({
  onConfirm,
  children,
  message = "هل أنت متأكد؟",
  variant = "danger",
  className = "",
}: {
  onConfirm: () => void;
  children: ReactNode;
  message?: string;
  variant?: BtnProps["variant"];
  className?: string;
}) {
  return (
    <Btn
      variant={variant}
      className={className}
      onClick={() => {
        if (window.confirm(message)) onConfirm();
      }}
    >
      {children}
    </Btn>
  );
}

/** Compact ordering controls: up/down arrows + manual position number input. */
export function OrderControls({
  index,
  total,
  onMove,
}: {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => index > 0 && onMove(index, index - 1)}
        disabled={index === 0}
        className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 disabled:opacity-30"
        title="لأعلى"
      >
        ▲
      </button>
      <input
        type="number"
        min={1}
        max={total}
        value={index + 1}
        onChange={(e) => {
          let to = Number(e.target.value) - 1;
          if (Number.isNaN(to)) return;
          to = Math.max(0, Math.min(total - 1, to));
          if (to !== index) onMove(index, to);
        }}
        className="h-7 w-12 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
        title="اكتب رقم الترتيب"
      />
      <button
        onClick={() => index < total - 1 && onMove(index, index + 1)}
        disabled={index === total - 1}
        className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 disabled:opacity-30"
        title="لأسفل"
      >
        ▼
      </button>
    </div>
  );
}
