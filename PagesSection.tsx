import { useSite } from "../../store/SiteContext";
import { Card, Field, TextInput, SectionTitle, Btn } from "../ui";
import { Logo } from "../../components/IconView";
import { fileToDataUrl, pickImageFile } from "../../utils/image";
import { MediaPicker } from "../MediaPicker";
import type { Theme } from "../../store/types";

const THEME_PRESETS: { name: string; primary: string; primaryDark: string; accent: string }[] = [
  { name: "أزرق", primary: "#2563eb", primaryDark: "#1d4ed8", accent: "#06b6d4" },
  { name: "بنفسجي", primary: "#7c3aed", primaryDark: "#6d28d9", accent: "#a855f7" },
  { name: "أخضر", primary: "#059669", primaryDark: "#047857", accent: "#10b981" },
  { name: "أحمر", primary: "#dc2626", primaryDark: "#b91c1c", accent: "#f97316" },
  { name: "برتقالي", primary: "#ea580c", primaryDark: "#c2410c", accent: "#f59e0b" },
  { name: "وردي", primary: "#db2777", primaryDark: "#be185d", accent: "#ec4899" },
  { name: "أسود", primary: "#0f172a", primaryDark: "#020617", accent: "#475569" },
  { name: "تركواز", primary: "#0891b2", primaryDark: "#0e7490", accent: "#06b6d4" },
];

const FONTS: Theme["font"][] = ["Tajawal", "Cairo", "Amiri"];

export function AppearanceSection() {
  const { data, mutate } = useSite();
  const s = data.settings;
  const t = data.theme;

  const setLogo = (kind: "emoji" | "image", value: string) =>
    mutate((d) => { d.settings.logoKind = kind; d.settings.logoValue = value; });

  const uploadLogo = () =>
    pickImageFile(async (file) => {
      const dataUrl = await fileToDataUrl(file, 256, 0.9);
      setLogo("image", dataUrl);
    });

  const setTheme = (patch: Partial<Theme>) => mutate((d) => { Object.assign(d.theme, patch); });

  return (
    <div className="space-y-6">
      <SectionTitle title="المظهر والتصميم" desc="تحكّم في الشعار والألوان والخطوط." />

      {/* Logo */}
      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🎨 شعار الموقع (Logo)</h3>
        <div className="mb-4 flex items-center gap-4">
          <Logo kind={s.logoKind} value={s.logoValue} size={56} />
          <span className="text-sm text-slate-500">معاينة الشعار</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="إيموجي كشعار">
            <TextInput value={s.logoKind === "emoji" ? s.logoValue : ""} placeholder="▶️" onChange={(e) => setLogo("emoji", e.target.value)} className="text-center text-xl" />
          </Field>
          <Field label="أو رفع صورة شعار">
            <Btn variant="soft" onClick={uploadLogo}>📤 رفع شعار من الجهاز</Btn>
          </Field>
        </div>
        <Field label="أو رابط صورة شعار خارجي">
          <TextInput value={s.logoKind === "image" && !s.logoValue.startsWith("data:") ? s.logoValue : ""} placeholder="https://..." onChange={(e) => setLogo("image", e.target.value)} />
        </Field>
      </Card>

      {/* Hero image */}
      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🖼 صورة الغلاف (Hero)</h3>
        <p className="mb-3 text-sm text-slate-500">خلفية أعلى الصفحة الرئيسية. اتركها فارغة للصورة الافتراضية.</p>
        <MediaPicker value={s.heroImageId} onChange={(id) => mutate((d) => { d.settings.heroImageId = id; })} />
      </Card>

      {/* Colors */}
      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🌈 ألوان الموقع</h3>
        <div className="mb-5 flex flex-wrap gap-2">
          {THEME_PRESETS.map((p) => (
            <button key={p.name} onClick={() => setTheme({ primary: p.primary, primaryDark: p.primaryDark, accent: p.accent })}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold transition ${t.primary === p.primary ? "border-slate-800" : "border-slate-200 hover:border-slate-300"}`}>
              <span className="h-4 w-4 rounded-full" style={{ background: p.primary }} />
              {p.name}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="اللون الأساسي" value={t.primary} onChange={(v) => setTheme({ primary: v })} />
          <ColorField label="اللون الداكن" value={t.primaryDark} onChange={(v) => setTheme({ primaryDark: v })} />
          <ColorField label="لون التمييز" value={t.accent} onChange={(v) => setTheme({ accent: v })} />
        </div>
      </Card>

      {/* Fonts */}
      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🔤 الخط</h3>
        <div className="flex flex-wrap gap-2">
          {FONTS.map((f) => (
            <button key={f} onClick={() => setTheme({ font: f })}
              className={`rounded-xl border-2 px-5 py-3 font-bold transition ${t.font === f ? "border-[color:var(--brand)] bg-blue-50 text-[color:var(--brand)]" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
              style={{ fontFamily: f }}>
              {f === "Tajawal" ? "تجوال (افتراضي)" : f === "Cairo" ? "القاهرة" : "أميري"}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200" />
        <TextInput value={value} onChange={(e) => onChange(e.target.value)} className="font-mono text-sm" />
      </div>
    </div>
  );
}
