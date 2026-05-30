import { useState } from "react";
import { useCommunity, timeAgo, cuid } from "../../community/store";
import { useSite } from "../../store/SiteContext";
import { Avatar } from "../../community/Identity";
import type { Role } from "../../community/types";
import { Card, SectionTitle, Btn, TextInput, Field, TextArea } from "../ui";

type Tab = "overview" | "users" | "chat" | "comments" | "settings";

export function CommunitySection() {
  const [tab, setTab] = useState<Tab>("overview");
  const TABS: [Tab, string][] = [
    ["overview", "نظرة عامة"],
    ["users", "الأعضاء"],
    ["chat", "الشات"],
    ["comments", "التعليقات"],
    ["settings", "الإعدادات"],
  ];
  return (
    <div className="space-y-5">
      <SectionTitle title="المجتمع والتواصل" desc="إدارة الشات والتعليقات والأعضاء داخل منطقة الكورس." />
      <Card className="!p-2">
        <div className="flex flex-wrap gap-1">
          {TABS.map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-[color:var(--brand)] text-white" : "text-slate-600 hover:bg-slate-100"}`}>{l}</button>
          ))}
        </div>
      </Card>
      {tab === "overview" && <Overview />}
      {tab === "users" && <Users />}
      {tab === "chat" && <ChatMod />}
      {tab === "comments" && <CommentsMod />}
      {tab === "settings" && <Settings />}
    </div>
  );
}

function Overview() {
  const { data, onlineIds } = useCommunity();
  const stats = [
    { icon: "👥", label: "إجمالي الأعضاء", value: data.users.length, color: "#2563eb" },
    { icon: "🟢", label: "متصل الآن", value: onlineIds.length, color: "#10b981" },
    { icon: "💬", label: "رسائل الشات", value: data.chat.filter((m) => !m.deleted).length, color: "#06b6d4" },
    { icon: "📝", label: "التعليقات", value: data.comments.length, color: "#8b5cf6" },
    { icon: "✉️", label: "الرسائل الخاصة", value: data.pms.length, color: "#f59e0b" },
    { icon: "🚫", label: "أعضاء محظورون", value: data.users.filter((u) => u.banned).length, color: "#ef4444" },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-lg" style={{ background: `${s.color}1a` }}>{s.icon}</span>
          <div className="font-display text-2xl font-black text-slate-900">{s.value}</div>
          <div className="mt-1 text-xs font-bold text-slate-500">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function Users() {
  const { data, mutate, isOnline } = useCommunity();
  const setRole = (id: string, role: Role) => mutate((d) => { const u = d.users.find((x) => x.id === id); if (u) u.role = role; });
  const toggleBan = (id: string) => mutate((d) => { const u = d.users.find((x) => x.id === id); if (u) u.banned = !u.banned; });

  return (
    <Card>
      <div className="space-y-2">
        {data.users.length === 0 && <p className="py-6 text-center text-sm text-slate-400">لا يوجد أعضاء بعد.</p>}
        {data.users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <Avatar user={u} size={40} showStatus />
            <div className="min-w-[120px] flex-1">
              <div className="text-sm font-bold text-slate-800">{u.name} {u.banned && <span className="text-red-500">🚫</span>}</div>
              <div className="text-[10px] text-slate-400">{isOnline(u.id) ? "متصل الآن" : `آخر ظهور ${timeAgo(u.lastSeen)}`}</div>
            </div>
            <select value={u.role} onChange={(e) => setRole(u.id, e.target.value as Role)} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs outline-none focus:border-[color:var(--brand)]">
              <option value="member">عضو</option>
              <option value="moderator">مشرف</option>
              <option value="admin">إدارة</option>
            </select>
            <Btn variant={u.banned ? "soft" : "danger"} className="!py-1.5 text-xs" onClick={() => toggleBan(u.id)}>{u.banned ? "إلغاء الحظر" : "حظر"}</Btn>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ChatMod() {
  const { data, mutate, userById } = useCommunity();
  const [ann, setAnn] = useState("");
  const messages = data.chat.filter((m) => !m.deleted).sort((a, b) => b.ts - a.ts);

  const postAnnouncement = () => {
    if (!ann.trim()) return;
    mutate((d) => { d.chat.push({ id: cuid("m"), userId: "system", text: ann.trim(), ts: Date.now(), pinned: true, announcement: true }); });
    setAnn("");
  };
  const del = (id: string) => mutate((d) => { const m = d.chat.find((x) => x.id === id); if (m) m.deleted = true; });
  const pin = (id: string) => mutate((d) => { const m = d.chat.find((x) => x.id === id); if (m) m.pinned = !m.pinned; });

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-display mb-3 text-base font-extrabold text-slate-900">📢 نشر إعلان مثبّت في الشات</h3>
        <div className="flex gap-2">
          <TextInput value={ann} onChange={(e) => setAnn(e.target.value)} placeholder="نص الإعلان..." />
          <Btn onClick={postAnnouncement}>نشر</Btn>
        </div>
      </Card>
      <Card>
        <h3 className="font-display mb-3 text-base font-extrabold text-slate-900">آخر الرسائل</h3>
        <div className="max-h-[400px] space-y-2 overflow-y-auto">
          {messages.length === 0 && <p className="py-6 text-center text-sm text-slate-400">لا توجد رسائل.</p>}
          {messages.map((m) => {
            const u = m.userId === "system" ? null : userById(m.userId);
            return (
              <div key={m.id} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2 text-sm">
                {m.announcement ? <span className="text-lg">📢</span> : <Avatar user={u} size={30} />}
                <span className="font-bold text-slate-700">{m.announcement ? "إعلان" : u?.name || "عضو"}:</span>
                <span className="flex-1 truncate text-slate-600">{m.text}</span>
                <span className="text-[10px] text-slate-400">{timeAgo(m.ts)}</span>
                <button onClick={() => pin(m.id)} className="rounded-md px-2 py-1 text-xs text-amber-600 hover:bg-amber-50">{m.pinned ? "إلغاء" : "تثبيت"}</button>
                <button onClick={() => del(m.id)} className="rounded-md px-2 py-1 text-xs text-red-500 hover:bg-red-50">حذف</button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function CommentsMod() {
  const { data, mutate, userById } = useCommunity();
  const { data: site } = useSite();
  const comments = [...data.comments].sort((a, b) => b.ts - a.ts);
  const lessonName = (id: string) => {
    for (const c of site.chapters) { const l = c.lessons.find((x) => x.id === id); if (l) return l.title; }
    return "—";
  };
  const del = (id: string) => mutate((d) => { d.comments = d.comments.filter((c) => c.id !== id && c.parentId !== id); });
  const pin = (id: string) => mutate((d) => { const c = d.comments.find((x) => x.id === id); if (c) c.pinned = !c.pinned; });

  return (
    <Card>
      <div className="max-h-[500px] space-y-2 overflow-y-auto">
        {comments.length === 0 && <p className="py-6 text-center text-sm text-slate-400">لا توجد تعليقات.</p>}
        {comments.map((c) => {
          const u = userById(c.userId);
          return (
            <div key={c.id} className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
              <div className="mb-1 flex items-center gap-2 text-xs">
                <Avatar user={u} size={26} />
                <span className="font-bold text-slate-700">{u?.name || "عضو"}</span>
                <span className="text-slate-400">على: {lessonName(c.lessonId)}</span>
                {c.parentId && <span className="rounded bg-slate-200 px-1.5 text-[9px]">رد</span>}
                {c.pinned && <span className="rounded bg-amber-100 px-1.5 text-[9px] text-amber-700">📌</span>}
                <span className="mr-auto text-[10px] text-slate-400">{timeAgo(c.ts)}</span>
              </div>
              <p className="mb-1.5 text-sm text-slate-700">{c.text}</p>
              <div className="flex gap-2">
                <button onClick={() => pin(c.id)} className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-600 hover:bg-amber-100">{c.pinned ? "إلغاء التثبيت" : "تثبيت"}</button>
                <button onClick={() => del(c.id)} className="rounded-md bg-red-50 px-2 py-1 text-xs text-red-500 hover:bg-red-100">حذف</button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Settings() {
  const { data, mutate } = useCommunity();
  const { data: site } = useSite();
  const s = data.settings;
  const allLessons = site.chapters.flatMap((c) => c.lessons.map((l) => ({ id: l.id, title: `${c.title} › ${l.title}` })));

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-display mb-4 text-base font-extrabold text-slate-900">التفعيل العام</h3>
        <div className="space-y-3">
          <Toggle label="تفعيل شات المجتمع" checked={s.chatEnabled} onChange={(v) => mutate((d) => { d.settings.chatEnabled = v; })} />
          <Toggle label="تفعيل التعليقات على الدروس" checked={s.commentsEnabled} onChange={(v) => mutate((d) => { d.settings.commentsEnabled = v; })} />
        </div>
      </Card>

      <Card>
        <h3 className="font-display mb-2 text-base font-extrabold text-slate-900">🚫 الكلمات الممنوعة</h3>
        <Field label="افصل بين الكلمات بفاصلة (,) — ستُستبدل تلقائيًا بنجوم في الرسائل والتعليقات." >
          <TextArea rows={2} value={s.blockedWords.join("، ")} onChange={(e) => mutate((d) => { d.settings.blockedWords = e.target.value.split(/[،,]/).map((w) => w.trim()).filter(Boolean); })} placeholder="كلمة1، كلمة2، كلمة3" />
        </Field>
      </Card>

      <Card>
        <h3 className="font-display mb-3 text-base font-extrabold text-slate-900">تعطيل التعليقات لدروس محددة</h3>
        <div className="max-h-[300px] space-y-1.5 overflow-y-auto">
          {allLessons.map((l) => {
            const off = s.disabledLessons.includes(l.id);
            return (
              <div key={l.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <span className="truncate text-sm text-slate-700">{l.title}</span>
                <Btn variant={off ? "danger" : "soft"} className="!py-1.5 text-xs" onClick={() => mutate((d) => {
                  const i = d.settings.disabledLessons.indexOf(l.id);
                  if (i >= 0) d.settings.disabledLessons.splice(i, 1); else d.settings.disabledLessons.push(l.id);
                })}>{off ? "معطّلة" : "مفعّلة"}</Btn>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[color:var(--brand)]" />
      <span className="text-sm font-bold text-slate-700">{label}</span>
    </label>
  );
}
