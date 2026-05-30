import { useState } from "react";
import { useCommunity } from "./store";
import { Avatar } from "./Identity";

/** Shows a "✓✓ شوهدت" indicator with the count and a popover list of viewers. */
export function SeenBy({ seenBy, light = false }: { seenBy?: string[]; light?: boolean }) {
  const { userById } = useCommunity();
  const [open, setOpen] = useState(false);
  const ids = seenBy || [];
  const viewers = ids.map((id) => userById(id)).filter(Boolean);

  if (viewers.length === 0) {
    return <span className={`text-[10px] ${light ? "text-white/60" : "text-slate-400"}`}>✓ أُرسلت</span>;
  }

  return (
    <span className="relative inline-flex">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        className={`flex items-center gap-1 text-[10px] font-bold ${light ? "text-cyan-200" : "text-[color:var(--brand)]"} hover:opacity-80`}
        title="من شاهد الرسالة"
      >
        ✓✓ {viewers.length}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setOpen(false); }} />
          <div className="absolute bottom-full z-50 mb-1 max-h-48 w-44 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-right shadow-xl">
            <div className="mb-1 px-1 text-[10px] font-bold text-slate-400">شاهدها ({viewers.length})</div>
            {viewers.map((u) => (
              <div key={u!.id} className="flex items-center gap-2 rounded-lg px-1.5 py-1">
                <Avatar user={u} size={22} />
                <span className="truncate text-xs font-medium text-slate-700">{u!.name}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </span>
  );
}
