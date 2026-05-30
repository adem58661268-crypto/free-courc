import { useState } from "react";
import { useCommunity, timeAgo, cuid } from "./store";
import { Avatar, ProfileSetup } from "./Identity";
import { RichText } from "./RichText";

export function Messages() {
  const { data, me, mutate, userById, isOnline, filterWords } = useCommunity();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [text, setText] = useState("");

  if (!me) return <div className="mx-auto max-w-md py-8"><ProfileSetup /></div>;

  const myBlocks = data.blocks.filter((b) => b.by === me.id).map((b) => b.user);
  const others = data.users.filter((u) => u.id !== me.id);

  // last message per conversation partner
  const convo = (otherId: string) =>
    data.pms.filter((m) => (m.from === me.id && m.to === otherId) || (m.from === otherId && m.to === me.id)).sort((a, b) => a.ts - b.ts);

  const partners = others
    .map((u) => ({ u, msgs: convo(u.id) }))
    .filter((x) => x.msgs.length > 0)
    .sort((a, b) => b.msgs[b.msgs.length - 1].ts - a.msgs[a.msgs.length - 1].ts);

  const unreadCount = (otherId: string) => data.pms.filter((m) => m.from === otherId && m.to === me.id && !m.read).length;

  const open = (id: string) => {
    setActiveId(id);
    mutate((d) => { d.pms.forEach((m) => { if (m.from === id && m.to === me.id) m.read = true; }); });
  };

  const send = () => {
    if (!activeId) return;
    const clean = filterWords(text.trim());
    if (!clean) return;
    if (myBlocks.includes(activeId)) return;
    mutate((d) => {
      d.pms.push({ id: cuid("pm"), from: me.id, to: activeId, text: clean, ts: Date.now(), read: false });
      d.notifications.push({ id: cuid("n"), userId: activeId, type: "pm", text: `رسالة جديدة من ${me.name}`, ts: Date.now(), read: false });
    });
    setText("");
  };

  const toggleBlock = (id: string) => mutate((d) => {
    const i = d.blocks.findIndex((b) => b.by === me.id && b.user === id);
    if (i >= 0) d.blocks.splice(i, 1); else d.blocks.push({ by: me.id, user: id });
  });

  const active = activeId ? userById(activeId) : null;
  const activeMsgs = activeId ? convo(activeId) : [];
  const blocked = activeId ? myBlocks.includes(activeId) : false;

  return (
    <div className="flex h-[70vh]">
      {/* conversations list */}
      <div className={`w-full border-l border-slate-100 sm:w-64 sm:shrink-0 ${activeId ? "hidden sm:block" : ""}`}>
        <div className="border-b border-slate-100 px-4 py-3">
          <h3 className="font-display text-base font-extrabold text-slate-900">✉️ الرسائل</h3>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: "calc(70vh - 120px)" }}>
          {partners.length === 0 && <p className="px-4 py-6 text-center text-xs text-slate-400">لا توجد محادثات بعد. ابدأ واحدة من الأعضاء بالأسفل.</p>}
          {partners.map(({ u, msgs }) => {
            const last = msgs[msgs.length - 1];
            const unread = unreadCount(u.id);
            return (
              <button key={u.id} onClick={() => open(u.id)} className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-right transition hover:bg-slate-50 ${activeId === u.id ? "bg-blue-50" : ""}`}>
                <Avatar user={u} size={40} showStatus />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="truncate text-sm font-bold text-slate-800">{u.name}</span>
                    {unread > 0 && <span className="rounded-full bg-[color:var(--brand)] px-1.5 text-[10px] font-bold text-white">{unread}</span>}
                  </div>
                  <span className="block truncate text-xs text-slate-400">{last.text}</span>
                </div>
              </button>
            );
          })}
        </div>
        {/* start new */}
        <div className="border-t border-slate-100 p-2">
          <div className="mb-1 px-2 text-[10px] font-bold text-slate-400">ابدأ محادثة:</div>
          <div className="flex flex-wrap gap-1 px-1">
            {others.slice(0, 12).map((u) => (
              <button key={u.id} onClick={() => open(u.id)} title={u.name} className="transition hover:scale-110"><Avatar user={u} size={30} showStatus /></button>
            ))}
          </div>
        </div>
      </div>

      {/* conversation */}
      <div className={`flex flex-1 flex-col ${activeId ? "" : "hidden sm:flex"}`}>
        {!active ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-400">اختر محادثة لعرضها</div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <button onClick={() => setActiveId(null)} className="text-slate-400 sm:hidden">→</button>
                <Avatar user={active} size={38} showStatus />
                <div>
                  <div className="text-sm font-bold text-slate-800">{active.name}</div>
                  <div className="text-[10px] text-slate-400">{isOnline(active.id) ? <span className="text-emerald-600">متصل الآن</span> : `آخر ظهور ${timeAgo(active.lastSeen)}`}</div>
                </div>
              </div>
              <button onClick={() => toggleBlock(active.id)} className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${blocked ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>
                {blocked ? "🚫 محظور" : "حظر"}
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
              {activeMsgs.map((m) => {
                const mine = m.from === me.id;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-800"}`}>
                      <span className="whitespace-pre-wrap break-words"><RichText text={m.text} light={mine} /></span>
                      <div className={`mt-0.5 flex items-center gap-1.5 text-[9px] ${mine ? "text-white/70" : "text-slate-400"}`}>
                        <span>{timeAgo(m.ts)}</span>
                        {mine && <span className={m.read ? "text-cyan-200" : ""}>{m.read ? "✓✓ تمت المشاهدة" : "✓ أُرسلت"}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {blocked ? (
              <div className="border-t border-slate-100 p-3 text-center text-xs text-red-500">لقد حظرت هذا المستخدم. ألغِ الحظر للمراسلة.</div>
            ) : (
              <div className="flex items-center gap-2 border-t border-slate-100 p-3">
                <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="اكتب رسالة..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100" />
                <button onClick={send} disabled={!text.trim()} className="rounded-xl bg-[color:var(--brand)] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40">إرسال</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
