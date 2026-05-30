import { useState } from "react";
import { useCommunity, canModerate, timeAgo, cuid } from "./store";
import { Avatar, ProfileSetup, RoleBadge } from "./Identity";
import { RichText } from "./RichText";
import type { Comment } from "./types";

type SortKey = "new" | "top";

export function Comments({ lessonId }: { lessonId: string }) {
  const { data, me, mutate, userById, filterWords } = useCommunity();
  const [text, setText] = useState("");
  const [sort, setSort] = useState<SortKey>("new");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const disabled = data.settings.disabledLessons.includes(lessonId) || !data.settings.commentsEnabled;
  const all = data.comments.filter((c) => c.lessonId === lessonId);
  const roots = all.filter((c) => !c.parentId);
  const sorted = [...roots].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return sort === "top" ? b.likes.length - a.likes.length : b.ts - a.ts;
  });
  const repliesOf = (id: string) => all.filter((c) => c.parentId === id).sort((a, b) => a.ts - b.ts);

  const add = (parentId?: string) => {
    if (!me) return;
    const clean = filterWords(text.trim());
    if (!clean) return;
    mutate((d) => {
      d.comments.push({ id: cuid("cm"), lessonId, userId: me.id, text: clean, ts: Date.now(), parentId, likes: [] });
      if (parentId) {
        const parent = d.comments.find((c) => c.id === parentId);
        if (parent && parent.userId !== me.id) {
          d.notifications.push({ id: cuid("n"), userId: parent.userId, type: "reply", text: `${me.name} ردّ على تعليقك`, ts: Date.now(), read: false });
        }
      }
    });
    setText(""); setReplyTo(null);
  };

  const like = (id: string) => {
    if (!me) return;
    mutate((d) => {
      const c = d.comments.find((x) => x.id === id);
      if (!c) return;
      const i = c.likes.indexOf(me.id);
      if (i >= 0) c.likes.splice(i, 1); else c.likes.push(me.id);
    });
  };
  const del = (id: string) => mutate((d) => { d.comments = d.comments.filter((c) => c.id !== id && c.parentId !== id); });
  const pin = (id: string) => mutate((d) => { const c = d.comments.find((x) => x.id === id); if (c) c.pinned = !c.pinned; });
  const saveEdit = (id: string) => {
    mutate((d) => { const c = d.comments.find((x) => x.id === id); if (c) { c.text = filterWords(editText.trim()); c.editedTs = Date.now(); } });
    setEditId(null); setEditText("");
  };

  if (disabled) {
    return <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-400">🔒 التعليقات معطّلة لهذا الدرس.</div>;
  }

  const Row = ({ c, isReply = false }: { c: Comment; isReply?: boolean }) => {
    const u = userById(c.userId);
    const mine = me && c.userId === me.id;
    const liked = me ? c.likes.includes(me.id) : false;
    return (
      <div className={`flex gap-3 ${isReply ? "mr-10 mt-3" : ""}`}>
        <Avatar user={u} size={36} showStatus />
        <div className="flex-1">
          <div className="rounded-2xl bg-slate-50 p-3">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-800">{u?.name || "عضو"}</span>
              {u && <RoleBadge role={u.role} />}
              {c.pinned && <span className="rounded bg-amber-100 px-1.5 text-[9px] font-bold text-amber-700">📌 مثبّت</span>}
              <span className="text-[10px] text-slate-400">{timeAgo(c.ts)}{c.editedTs ? " (معدّل)" : ""}</span>
            </div>
            {editId === c.id ? (
              <div className="flex gap-2">
                <input value={editText} onChange={(e) => setEditText(e.target.value)} className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[color:var(--brand)]" />
                <button onClick={() => saveEdit(c.id)} className="rounded-lg bg-[color:var(--brand)] px-3 text-xs font-bold text-white">حفظ</button>
                <button onClick={() => setEditId(null)} className="rounded-lg bg-slate-200 px-3 text-xs font-bold text-slate-600">إلغاء</button>
              </div>
            ) : (
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700"><RichText text={c.text} /></p>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 px-1 text-[11px] text-slate-400">
            <button onClick={() => like(c.id)} className={`flex items-center gap-1 transition hover:text-[color:var(--brand)] ${liked ? "font-bold text-[color:var(--brand)]" : ""}`}>👍 {c.likes.length || ""}</button>
            {!isReply && <button onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setText(""); }} className="hover:text-[color:var(--brand)]">رد</button>}
            {mine && <button onClick={() => { setEditId(c.id); setEditText(c.text); }} className="hover:text-slate-700">تعديل</button>}
            {me && canModerate(me.role) && <button onClick={() => pin(c.id)} className="hover:text-amber-600">{c.pinned ? "إلغاء التثبيت" : "تثبيت"}</button>}
            {(mine || (me && canModerate(me.role))) && <button onClick={() => del(c.id)} className="hover:text-red-500">حذف</button>}
          </div>

          {replyTo === c.id && me && (
            <div className="mt-2 flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add(c.id)} placeholder="اكتب ردًا..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[color:var(--brand)]" />
              <button onClick={() => add(c.id)} className="rounded-xl bg-[color:var(--brand)] px-4 text-sm font-bold text-white">رد</button>
            </div>
          )}

          {repliesOf(c.id).map((r) => <Row key={r.id} c={r} isReply />)}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-12 border-t border-slate-100 pt-8">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">💬 التعليقات <span className="text-sm font-normal text-slate-400">({roots.length})</span></h3>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button onClick={() => setSort("new")} className={`rounded-lg px-3 py-1.5 transition ${sort === "new" ? "bg-white text-[color:var(--brand)] shadow-sm" : "text-slate-500"}`}>الأحدث</button>
          <button onClick={() => setSort("top")} className={`rounded-lg px-3 py-1.5 transition ${sort === "top" ? "bg-white text-[color:var(--brand)] shadow-sm" : "text-slate-500"}`}>الأكثر إعجابًا</button>
        </div>
      </div>

      {!me ? (
        <div className="mx-auto max-w-md"><ProfileSetup compact /></div>
      ) : (
        <div className="mb-6 flex gap-3">
          <Avatar user={me} size={36} />
          <div className="flex flex-1 gap-2">
            <input value={replyTo ? "" : text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !replyTo && add()} placeholder="أضف تعليقًا..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100" />
            <button onClick={() => add()} disabled={!!replyTo || !text.trim()} className="rounded-xl bg-[color:var(--brand)] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40">نشر</button>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {sorted.length === 0 && <p className="py-6 text-center text-sm text-slate-400">لا توجد تعليقات بعد. كن أول من يعلّق!</p>}
        {sorted.map((c) => <Row key={c.id} c={c} />)}
      </div>
    </div>
  );
}
