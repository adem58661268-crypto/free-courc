import { useState } from "react";
import { useCommunity, timeAgo } from "./store";
import { Avatar, RoleBadge } from "./Identity";
import { ProfileEditor } from "./ProfileEditor";
import { Chat } from "./Chat";
import { Messages } from "./Messages";

type Tab = "chat" | "messages" | "members";

export function CommunityPanel() {
  const { data, me, onlineIds, mutate } = useCommunity();
  const [tab, setTab] = useState<Tab>("chat");
  const [showNotif, setShowNotif] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  const myNotifs = me ? data.notifications.filter((n) => n.userId === me.id).sort((a, b) => b.ts - a.ts) : [];
  const unread = myNotifs.filter((n) => !n.read).length;
  const myUnreadPMs = me ? data.pms.filter((m) => m.to === me.id && !m.read).length : 0;

  const markAllRead = () => mutate((d) => { d.notifications.forEach((n) => { if (me && n.userId === me.id) n.read = true; }); });

  return (
    <div className="rounded-3xl bg-white shadow-xl shadow-slate-200/60">
      {editProfile && <ProfileEditor onClose={() => setEditProfile(false)} />}

      {/* my profile bar */}
      {me && (
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-2.5">
          <Avatar user={me} size={38} showStatus />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-bold text-slate-800">{me.name}</span>
              <RoleBadge role={me.role} />
            </div>
            <span className="text-[10px] text-emerald-600">أنت متصل الآن</span>
          </div>
          <button onClick={() => setEditProfile(true)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200">
            ✏️ تعديل الملف
          </button>
        </div>
      )}

      {/* tabs header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
        <div className="flex gap-1">
          {([["chat", "💬 الشات"], ["messages", "✉️ الرسائل"], ["members", "👥 الأعضاء"]] as [Tab, string][]).map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} className={`relative rounded-xl px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-[color:var(--brand)] text-white" : "text-slate-600 hover:bg-slate-100"}`}>
              {l}
              {t === "messages" && myUnreadPMs > 0 && <span className="absolute -top-1 -left-1 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{myUnreadPMs}</span>}
            </button>
          ))}
        </div>

        {/* notifications */}
        {me && (
          <div className="relative">
            <button onClick={() => { setShowNotif((v) => !v); if (!showNotif) markAllRead(); }} className="relative flex h-10 w-10 items-center justify-center rounded-xl text-xl hover:bg-slate-100">
              🔔
              {unread > 0 && <span className="absolute -top-0.5 -left-0.5 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{unread}</span>}
            </button>
            {showNotif && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotif(false)} />
                <div className="absolute left-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="mb-1 px-2 py-1 text-xs font-bold text-slate-500">الإشعارات</div>
                  {myNotifs.length === 0 && <p className="px-2 py-4 text-center text-xs text-slate-400">لا توجد إشعارات</p>}
                  {myNotifs.slice(0, 15).map((n) => (
                    <div key={n.id} className="rounded-xl px-3 py-2 text-xs hover:bg-slate-50">
                      <div className="text-slate-700">{n.text}</div>
                      <div className="text-[10px] text-slate-400">{timeAgo(n.ts)}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {tab === "chat" && <Chat />}
      {tab === "messages" && <Messages />}
      {tab === "members" && <MembersTab onlineIds={onlineIds} />}
    </div>
  );
}

function MembersTab({ onlineIds }: { onlineIds: string[] }) {
  const { data, isOnline } = useCommunity();
  const sorted = [...data.users].sort((a, b) => Number(isOnline(b.id)) - Number(isOnline(a.id)));
  return (
    <div className="p-4">
      <p className="mb-3 text-xs font-bold text-emerald-600">{onlineIds.length} متصل الآن · {data.users.length} عضو إجمالًا</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {sorted.map((u) => (
          <div key={u.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <Avatar user={u} size={40} showStatus />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold text-slate-800">{u.name}</span>
                <RoleBadge role={u.role} />
              </div>
              <span className="text-[10px] text-slate-400">{isOnline(u.id) ? "متصل الآن" : `آخر ظهور ${timeAgo(u.lastSeen)}`}</span>
            </div>
          </div>
        ))}
        {data.users.length === 0 && <p className="col-span-2 py-6 text-center text-sm text-slate-400">لا يوجد أعضاء بعد.</p>}
      </div>
    </div>
  );
}
