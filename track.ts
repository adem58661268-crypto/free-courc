import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import { Card, SectionTitle, Btn, TextInput, OrderControls } from "../ui";

const PRESETS = [
  { label: "يوتيوب", icon: "▶️", color: "#ef4444" },
  { label: "تيليجرام", icon: "✈️", color: "#0ea5e9" },
  { label: "إنستغرام", icon: "📷", color: "#d946ef" },
  { label: "تيك توك", icon: "🎵", color: "#0f172a" },
  { label: "فيسبوك", icon: "👍", color: "#2563eb" },
  { label: "تويتر/X", icon: "✖️", color: "#0f172a" },
  { label: "واتساب", icon: "💬", color: "#16a34a" },
  { label: "موقع", icon: "🌐", color: "#475569" },
  { label: "تحميل ملف", icon: "📥", color: "#7c3aed" },
];

export function LinksSection() {
  const { data, mutate } = useSite();
  const move = (from: number, to: number) => mutate((d) => { const [m] = d.socials.splice(from, 1); d.socials.splice(to, 0, m); });

  return (
    <div className="space-y-6">
      <SectionTitle
        title="الروابط ووسائل التواصل"
        desc="روابط تظهر في تذييل الموقع. يمكنك أيضًا إضافة أزرار وروابط داخل أي درس أو صفحة عبر كتل (زر/رابط)."
        action={<Btn onClick={() => mutate((d) => { d.socials.push({ id: uid("so"), label: "رابط جديد", icon: "🔗", url: "https://", color: "#475569" }); })}>+ رابط جديد</Btn>}
      />

      <Card>
        <div className="mb-4">
          <div className="mb-2 text-xs font-bold text-slate-500">إضافة سريعة:</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => mutate((d) => { d.socials.push({ id: uid("so"), label: p.label, icon: p.icon, url: "https://", color: p.color }); })}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[color:var(--brand)] hover:bg-blue-50">
                <span>{p.icon}</span> {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {data.socials.map((so, i) => (
            <div key={so.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
              <OrderControls index={i} total={data.socials.length} onMove={move} />
              <TextInput value={so.icon} onChange={(e) => mutate((d) => { d.socials[i].icon = e.target.value; })} className="!w-14 text-center" />
              <TextInput value={so.label} onChange={(e) => mutate((d) => { d.socials[i].label = e.target.value; })} className="!w-28" placeholder="الاسم" />
              <TextInput value={so.url} onChange={(e) => mutate((d) => { d.socials[i].url = e.target.value; })} className="flex-1" placeholder="https://..." />
              <input type="color" value={so.color} onChange={(e) => mutate((d) => { d.socials[i].color = e.target.value; })} className="h-9 w-10 cursor-pointer rounded border border-slate-200" />
              <Btn variant="danger" className="!px-2.5 !py-2" onClick={() => mutate((d) => { d.socials = d.socials.filter((x) => x.id !== so.id); })}>🗑</Btn>
            </div>
          ))}
          {data.socials.length === 0 && <p className="py-6 text-center text-sm text-slate-400">لا توجد روابط. أضف من الأعلى.</p>}
        </div>
      </Card>
    </div>
  );
}
