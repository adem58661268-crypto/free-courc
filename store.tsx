import { useState, useRef, useEffect } from "react";
import { useCommunity, canModerate, timeAgo, cuid } from "./store";
import { Avatar, EmojiPicker, ProfileSetup, RoleBadge } from "./Identity";
import { fileToDataUrl, pickImageFile } from "../utils/image";
import { RichText } from "./RichText";
import { SeenBy } from "./SeenBy";
import type { ChatMessage } from "./types";

export function Chat() {
  const { data, me, mutate, onlineIds, userById, filterWords } = useCommunity();
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [pendingImage, setPendingImage] = useState<string>("");
  const endRef = useRef<HTMLDivElement>(null);

  const messages = data.chat.filter((m) => !m.deleted);
  const pinned = messages.filter((m) => m.pinned || m.announcement);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data.chat.length]);

  // "vu" system: mark all currently visible messages as seen by me
  useEffect(() => {
    if (!me) return;
    const unseen = data.chat.filter((m) => !m.deleted && m.userId !== me.id && !(m.seenBy || []).includes(me.id));
    if (unseen.length === 0) return;
    mutate((d) => {
      d.chat.forEach((m) => {
        if (!m.deleted && m.userId !== me.id) {
          if (!m.seenBy) m.seenBy = [];
          if (!m.seenBy.includes(me.id)) m.seenBy.push(me.id);
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.chat.length, me?.id]);

  if (!me) return <div className="mx-auto max-w-md py-8"><ProfileSetup /></div>;

  if (!data.settings.chatEnabled) {
    return <div className="py-16 text-center text-slate-400">💤 الشات معطّل حاليًا من قبل الإدارة.</div>;
  }

  if (me.banned) {
    return <div className="py-16 text-center text-red-500">🚫 تم حظرك من المشاركة في المجتمع.</div>;
  }

  const send = () => {
    const clean = filterWords(text.trim());
    if (!clean && !pendingImage) return;
    mutate((d) => {
      d.chat.push({ id: cuid("m"), userId: me.id, text: clean, image: pendingImage || undefined, ts: Date.now(), replyTo: replyTo?.id });
      // notify the replied-to user
      if (replyTo && replyTo.userId !== me.id) {
        d.notifications.push({ id: cuid("n"), userId: replyTo.userId, type: "reply", text: `${me.name} ردّ عليك في المجتمع`, ts: Date.now(), read: false });
      }
    });
    setText("");
    setReplyTo(null);
    setPendingImage("");
  };

  const attachImage = () => {
    pickImageFile(async (file) => {
      try {
        const dataUrl = await fileToDataUrl(file, 1000, 0.8);
        setPendingImage(dataUrl);
      } catch {
        /* ignore */
      }
    });
  };

  const del = (id: string) => mutate((d) => { const m = d.chat.find((x) => x.id === id); if (m) m.deleted = true; });
  const togglePin = (id: string) => mutate((d) => { const m = d.chat.find((x) => x.id === id); if (m) m.pinned = !m.pinned; });

  return (
    <div className="flex h-[70vh] flex-col">
      {/* header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="font-display text-base font-extrabold text-slate-900">💬 شات المجتمع</h3>
          <p className="text-xs text-emerald-600">{onlineIds.length} متصل الآن · {data.users.length} عضو</p>
        </div>
        <div className="flex -space-x-2 space-x-reverse">
          {data.users.filter((u) => onlineIds.includes(u.id)).slice(0, 5).map((u) => (
            <span key={u.id} className="ring-2 ring-white rounded-full"><Avatar user={u} size={26} /></span>
          ))}
        </div>
      </div>

      {/* pinned / announcements */}
      {pinned.length > 0 && (
        <div className="space-y-1 border-b border-amber-100 bg-amber-50/60 px-4 py-2">
          {pinned.map((m) => {
            const u = userById(m.userId);
            return (
              <div key={m.id} className="flex items-center gap-2 text-xs">
                <span>{m.announcement ? "📢" : "📌"}</span>
                <span className="font-bold text-amber-700">{u?.name || "إعلان"}:</span>
                <span className="flex-1 truncate text-amber-900">{m.text}</span>
                {canModerate(me.role) && <button onClick={() => togglePin(m.id)} className="text-amber-500 hover:text-amber-700">إلغاء</button>}
              </div>
            );
          })}
        </div>
      )}

      {/* messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-slate-400">كن أول من يكتب رسالة 👋</p>}
        {messages.map((m) => {
          const u = userById(m.userId);
          const mine = m.userId === me.id;
          const parent = m.replyTo ? data.chat.find((x) => x.id === m.replyTo) : null;
          const parentUser = parent ? userById(parent.userId) : null;
          return (
            <div key={m.id} className={`group flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
              <Avatar user={u} size={36} showStatus />
              <div className={`max-w-[78%] ${mine ? "items-end text-right" : ""}`}>
                <div className="mb-0.5 flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{u?.name || "عضو"}</span>
                  {u && <RoleBadge role={u.role} />}
                  <span className="text-[10px] text-slate-400">{timeAgo(m.ts)}</span>
                </div>
                <div className={`overflow-hidden rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${mine ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-800"}`}>
                  {parent && (
                    <div className={`mb-1 border-r-2 pr-2 text-xs ${mine ? "border-white/40 text-white/80" : "border-slate-300 text-slate-500"}`}>
                      ↩ {parentUser?.name}: {parent.text.slice(0, 40)}
                    </div>
                  )}
                  {m.image && (
                    <a href={m.image} target="_blank" rel="noreferrer" className="mb-1.5 block">
                      <img src={m.image} alt="" className="max-h-64 w-full rounded-xl object-cover" />
                    </a>
                  )}
                  {m.text && <div className="whitespace-pre-wrap break-words"><RichText text={m.text} light={mine} /></div>}
                </div>
                <div className={`mt-0.5 flex items-center gap-2 text-[10px] text-slate-400 ${mine ? "justify-end" : ""}`}>
                  <button onClick={() => setReplyTo(m)} className="opacity-0 transition hover:text-[color:var(--brand)] group-hover:opacity-100">رد</button>
                  {canModerate(me.role) && <button onClick={() => togglePin(m.id)} className="opacity-0 transition hover:text-amber-600 group-hover:opacity-100">{m.pinned ? "إلغاء التثبيت" : "تثبيت"}</button>}
                  {(mine || canModerate(me.role)) && <button onClick={() => del(m.id)} className="opacity-0 transition hover:text-red-500 group-hover:opacity-100">حذف</button>}
                  {mine && <SeenBy seenBy={m.seenBy} />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* reply bar */}
      {replyTo && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-1.5 text-xs">
          <span className="text-slate-500">↩ ردًا على: {replyTo.text.slice(0, 50)}</span>
          <button onClick={() => setReplyTo(null)} className="text-slate-400 hover:text-red-500">✕</button>
        </div>
      )}

      {/* image preview */}
      {pendingImage && (
        <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-4 py-2">
          <img src={pendingImage} alt="" className="h-14 w-14 rounded-lg object-cover" />
          <span className="flex-1 text-xs text-slate-500">صورة جاهزة للإرسال</span>
          <button onClick={() => setPendingImage("")} className="text-slate-400 hover:text-red-500">✕ إزالة</button>
        </div>
      )}

      {/* input */}
      <div className="relative flex items-center gap-2 border-t border-slate-100 p-3">
        <div className="relative">
          <button onClick={() => setShowEmoji((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-xl text-xl hover:bg-slate-100">😊</button>
          {showEmoji && <EmojiPicker onPick={(e) => setText((t) => t + e)} onClose={() => setShowEmoji(false)} />}
        </div>
        <button onClick={attachImage} title="إرفاق صورة" className="flex h-10 w-10 items-center justify-center rounded-xl text-xl hover:bg-slate-100">📷</button>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="اكتب رسالة أو الصق رابطًا..."
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100" />
        <button onClick={send} disabled={!text.trim() && !pendingImage} className="rounded-xl bg-[color:var(--brand)] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40">إرسال</button>
      </div>
    </div>
  );
}
