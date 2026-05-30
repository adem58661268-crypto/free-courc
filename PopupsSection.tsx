import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import type { ButtonAction, ActionType, ButtonSlot } from "../../store/types";
import { Card, SectionTitle, Btn, Field, TextInput, OrderControls } from "../ui";
import { ActionButton } from "../../public/ActionButton";

const SLOT_LABELS: Record<ButtonSlot, string> = {
  hero: "الغلاف الرئيسي",
  gate: "صفحة البداية",
  cta: "الدعوة للعمل",
  extra: "أزرار إضافية",
};

const ACTION_LABELS: Record<ActionType, string> = {
  start: "بدء الكورس",
  external: "رابط خارجي",
  page: "صفحة داخلية",
  chapter: "فصل معيّن",
  lesson: "درس معيّن",
  payment: "صفحة الدفع",
  social: "منصة تواصل",
  popup: "نافذة منبثقة",
  video: "تشغيل فيديو",
  download: "تحميل ملف",
};

const ANIMS = [
  ["none", "بدون"],
  ["pulse", "نبض"],
  ["bounce", "قفز"],
  ["float", "طفو"],
  ["shine", "لمعان"],
] as const;

const SIZES = [
  ["sm", "صغير"],
  ["md", "متوسط"],
  ["lg", "كبير"],
  ["xl", "ضخم"],
] as const;

export function ButtonsSection() {
  const { data, mutate } = useSite();

  const move = (from: number, to: number) =>
    mutate((d) => { const [m] = d.buttons.splice(from, 1); d.buttons.splice(to, 0, m); });

  const addButton = () =>
    mutate((d) => {
      d.buttons.push({
        id: uid("btn"), name: "زر جديد", slot: "extra", label: "زر جديد", icon: "👉",
        bgColor: data.theme.primary, textColor: "#ffffff", size: "md", animation: "none",
        visible: true, action: { type: "external", url: "" },
      });
    });

  return (
    <div className="space-y-5">
      <SectionTitle
        title="إدارة الأزرار"
        desc="تحكّم كامل في كل زر: النص، اللون، الحجم، الأيقونة، الحركة، المكان، والأهم: ماذا يحدث عند الضغط."
        action={<Btn onClick={addButton}>+ زر جديد</Btn>}
      />

      <div className="space-y-3">
        {data.buttons.map((b, i) => (
          <Card key={b.id}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <OrderControls index={i} total={data.buttons.length} onMove={move} />
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{b.name}</span>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[color:var(--brand)]">{SLOT_LABELS[b.slot]}</span>
              <div className="flex-1" />
              <button
                onClick={() => mutate((d) => { d.buttons[i].visible = !d.buttons[i].visible; })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${b.visible ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}
              >
                {b.visible ? "● ظاهر" : "○ مخفي"}
              </button>
              {!b.system && (
                <Btn variant="danger" className="!px-2.5 !py-1.5" onClick={() => { if (window.confirm("حذف هذا الزر؟")) mutate((d) => { d.buttons = d.buttons.filter((x) => x.id !== b.id); }); }}>🗑</Btn>
              )}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {/* Left: appearance */}
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <Field label="الأيقونة"><TextInput value={b.icon} onChange={(e) => mutate((d) => { d.buttons[i].icon = e.target.value; })} className="text-center" /></Field>
                  <div className="col-span-2"><Field label="النص"><TextInput value={b.label} onChange={(e) => mutate((d) => { d.buttons[i].label = e.target.value; })} /></Field></div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Field label="لون الخلفية">
                    <div className="flex items-center gap-1.5">
                      <input type="color" value={b.bgColor} onChange={(e) => mutate((d) => { d.buttons[i].bgColor = e.target.value; })} className="h-9 w-10 cursor-pointer rounded border border-slate-200" />
                      <TextInput value={b.bgColor} onChange={(e) => mutate((d) => { d.buttons[i].bgColor = e.target.value; })} className="font-mono text-xs" />
                    </div>
                  </Field>
                  <Field label="لون النص">
                    <div className="flex items-center gap-1.5">
                      <input type="color" value={b.textColor} onChange={(e) => mutate((d) => { d.buttons[i].textColor = e.target.value; })} className="h-9 w-10 cursor-pointer rounded border border-slate-200" />
                      <TextInput value={b.textColor} onChange={(e) => mutate((d) => { d.buttons[i].textColor = e.target.value; })} className="font-mono text-xs" />
                    </div>
                  </Field>
                </div>

                <Field label="الحجم">
                  <div className="flex gap-1.5">
                    {SIZES.map(([v, l]) => (
                      <button key={v} onClick={() => mutate((d) => { d.buttons[i].size = v; })} className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold ${b.size === v ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
                    ))}
                  </div>
                </Field>

                <Field label="الحركة (Animation)">
                  <div className="flex flex-wrap gap-1.5">
                    {ANIMS.map(([v, l]) => (
                      <button key={v} onClick={() => mutate((d) => { d.buttons[i].animation = v; })} className={`rounded-lg px-3 py-2 text-xs font-bold ${b.animation === v ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
                    ))}
                  </div>
                </Field>

                <Field label="المكان في الموقع">
                  <select
                    value={b.slot}
                    onChange={(e) => mutate((d) => { d.buttons[i].slot = e.target.value as ButtonSlot; })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--brand)]"
                  >
                    {(Object.keys(SLOT_LABELS) as ButtonSlot[]).map((sl) => (
                      <option key={sl} value={sl}>{SLOT_LABELS[sl]}</option>
                    ))}
                  </select>
                </Field>
              </div>

              {/* Right: action + preview */}
              <div className="space-y-3">
                <ActionEditor action={b.action} onChange={(action) => mutate((d) => { d.buttons[i].action = action; })} />
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                  <div className="mb-2 text-xs font-bold text-slate-400">معاينة مباشرة</div>
                  <ActionButton cfg={b} />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ActionEditor({ action, onChange }: { action: ButtonAction; onChange: (a: ButtonAction) => void }) {
  const { data } = useSite();
  const needsUrl = ["external", "payment", "video", "download"].includes(action.type);

  return (
    <div className="rounded-2xl border border-slate-200 bg-blue-50/40 p-4">
      <div className="mb-2 text-sm font-bold text-slate-700">⚡ ماذا يحدث عند الضغط؟</div>
      <select
        value={action.type}
        onChange={(e) => onChange({ type: e.target.value as ActionType })}
        className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold outline-none focus:border-[color:var(--brand)]"
      >
        {(Object.keys(ACTION_LABELS) as ActionType[]).map((t) => (
          <option key={t} value={t}>{ACTION_LABELS[t]}</option>
        ))}
      </select>

      {needsUrl && (
        <TextInput
          value={action.url || ""}
          placeholder={action.type === "video" ? "رابط يوتيوب..." : action.type === "payment" ? "رابط الدفع (اختياري إن ضبطته بالإعدادات)" : "https://..."}
          onChange={(e) => onChange({ ...action, url: e.target.value })}
        />
      )}

      {action.type === "page" && (
        <Select value={action.targetId} onChange={(v) => onChange({ ...action, targetId: v })} options={data.pages.map((p) => [p.slug, p.title])} placeholder="اختر صفحة" />
      )}
      {action.type === "chapter" && (
        <Select value={action.targetId} onChange={(v) => onChange({ ...action, targetId: v })} options={data.chapters.map((c) => [c.id, c.title])} placeholder="اختر فصلًا" />
      )}
      {action.type === "lesson" && (
        <Select value={action.targetId} onChange={(v) => onChange({ ...action, targetId: v })} options={data.chapters.flatMap((c) => c.lessons.map((l) => [l.id, `${c.title} › ${l.title}`] as [string, string]))} placeholder="اختر درسًا" />
      )}
      {action.type === "social" && (
        <Select value={action.targetId} onChange={(v) => onChange({ ...action, targetId: v })} options={data.socials.map((so) => [so.id, so.label])} placeholder="اختر منصة" />
      )}
      {action.type === "popup" && (
        <Select value={action.targetId} onChange={(v) => onChange({ ...action, targetId: v })} options={data.popups.map((p) => [p.id, p.title])} placeholder="اختر نافذة" />
      )}
      {action.type === "start" && <p className="text-xs text-slate-500">سينتقل المستخدم إلى محتوى الكورس مباشرة.</p>}
    </div>
  );
}

function Select({ value, onChange, options, placeholder }: { value?: string; onChange: (v: string) => void; options: [string, string][]; placeholder: string }) {
  return (
    <select value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--brand)]">
      <option value="">{placeholder}</option>
      {options.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
    </select>
  );
}
