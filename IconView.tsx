import { useState } from "react";
import { useCommunity } from "./store";
import type { CUser } from "./types";
import { AVATAR_COLORS, AVATAR_EMOJIS, EMOJIS, randomFrom } from "./emoji";
import { fileToDataUrl, pickImageFile } from "../utils/image";

export function Avatar({ user, size = 36, showStatus = false }: { user?: CUser | null; size?: number; showStatus?: boolean }) {
  const { isOnline } = useCommunity();
  if (!user) {
    return <span className="flex items-center justify-center rounded-full bg-slate-200 text-slate-400" style={{ width: size, height: size, fontSize: size * 0.5 }}>؟</span>;
  }
  const online = isOnline(user.id);
  return (
    <span className="relative inline-flex shrink-0">
      <span className="flex items-center justify-center overflow-hidden rounded-full text-white shadow-sm" style={{ width: size, height: size, fontSize: size * 0.5, background: user.color }}>
        {user.avatarImage ? (
          <img src={user.avatarImage} alt={user.name} className="h-full w-full object-cover" />
        ) : (
          user.avatar
        )}
      </span>
      {showStatus && (
        <span className={`absolute -bottom-0.5 -left-0.5 rounded-full border-2 border-white ${online ? "bg-emerald-500" : "bg-slate-300"}`} style={{ width: size * 0.32, height: size * 0.32 }} />
      )}
    </span>
  );
}

/** Role badge shown next to a user's name everywhere (chat, comments, members, messages). */
export function RoleBadge({ role, size = "sm" }: { role: CUser["role"]; size?: "sm" | "xs" }) {
  if (role === "member") return null;
  const cls = size === "xs" ? "px-1 text-[8px]" : "px-1.5 text-[9px]";
  if (role === "admin") return <span className={`inline-flex items-center gap-0.5 rounded bg-blue-100 font-bold text-blue-700 ${cls}`}>👑 إدارة</span>;
  return <span className={`inline-flex items-center gap-0.5 rounded bg-emerald-100 font-bold text-emerald-700 ${cls}`}>🛡️ مشرف</span>;
}

export function EmojiPicker({ onPick, onClose }: { onPick: (e: string) => void; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute bottom-full z-50 mb-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
        <div className="grid grid-cols-8 gap-0.5">
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => { onPick(e); onClose(); }} className="rounded-lg p-1.5 text-lg transition hover:bg-slate-100">{e}</button>
          ))}
        </div>
      </div>
    </>
  );
}

/** Inline profile creation card shown when the visitor has no community profile yet. */
export function ProfileSetup({ compact = false }: { compact?: boolean }) {
  const { createProfile } = useCommunity();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(() => randomFrom(AVATAR_EMOJIS));
  const [color, setColor] = useState(() => randomFrom(AVATAR_COLORS));
  const [image, setImage] = useState<string>("");

  const uploadAvatar = () => {
    pickImageFile(async (file) => {
      try {
        const dataUrl = await fileToDataUrl(file, 256, 0.85);
        setImage(dataUrl);
      } catch {
        /* ignore */
      }
    });
  };

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white ${compact ? "p-4" : "p-6"} text-center`}>
      <div className="mx-auto mb-3 flex items-center justify-center overflow-hidden rounded-full text-white shadow-md" style={{ width: 64, height: 64, fontSize: 30, background: color }}>
        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : avatar}
      </div>
      <h3 className="font-display mb-1 text-lg font-extrabold text-slate-900">أنشئ ملفك في المجتمع</h3>
      <p className="mb-4 text-xs text-slate-500">اختر اسمًا وصورة للمشاركة في المحادثة والتعليقات.</p>

      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك" maxLength={24}
        className="mb-3 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100" />

      {/* Upload from device */}
      <div className="mb-3 flex items-center justify-center gap-2">
        <button onClick={uploadAvatar} className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100">
          📷 رفع صورة من جهازك
        </button>
        {image && (
          <button onClick={() => setImage("")} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-500 transition hover:bg-red-100">
            إزالة
          </button>
        )}
      </div>

      <div className="mb-3">
        <div className="mb-1.5 text-xs font-bold text-slate-500">{image ? "أو اختر صورة رمزية بدل الصورة" : "اختر صورة رمزية"}</div>
        <div className="flex flex-wrap justify-center gap-1">
          {AVATAR_EMOJIS.slice(0, 16).map((e) => (
            <button key={e} onClick={() => { setAvatar(e); setImage(""); }} className={`rounded-lg p-1.5 text-lg transition ${!image && avatar === e ? "bg-blue-100 ring-2 ring-[color:var(--brand)]" : "hover:bg-slate-100"}`}>{e}</button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-1.5 text-xs font-bold text-slate-500">لون الخلفية</div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {AVATAR_COLORS.map((c) => (
            <button key={c} onClick={() => setColor(c)} className={`h-7 w-7 rounded-full border-2 ${color === c ? "border-slate-800" : "border-white"}`} style={{ background: c }} />
          ))}
        </div>
      </div>

      <button onClick={() => createProfile(name, avatar, color, image || undefined)} disabled={!name.trim()}
        className="w-full rounded-xl bg-[color:var(--brand)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40">
        دخول المجتمع ←
      </button>
    </div>
  );
}
