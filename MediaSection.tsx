import { useState, useEffect, useMemo, useCallback } from "react";
import { getAnalytics, resetAnalytics, type ANData, type ANEvent } from "../../analytics/track";
import { useUI } from "../../store/UIContext";
import { SectionTitle, Btn, Card } from "../ui";
import { StatCard, LineChart, BarList, Donut, ChartCard } from "../charts";

type RangeKey = "today" | "7d" | "30d" | "365d" | "all";
const RANGES: [RangeKey, string][] = [
  ["today", "اليوم"],
  ["7d", "أسبوع"],
  ["30d", "شهر"],
  ["365d", "سنة"],
  ["all", "الكل"],
];
const DAY = 86400000;
const PALETTE = ["#2563eb", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#64748b", "#0ea5e9", "#14b8a6"];

const PATH_NAMES: Record<string, string> = {
  "/": "الصفحة الرئيسية",
  "/learn": "صفحة التعلم",
  "/start": "صفحة البداية",
  "/p/about": "من نحن",
  "/p/contact": "تواصل معنا",
};

function rangeStart(key: RangeKey): number {
  const now = Date.now();
  switch (key) {
    case "today": return new Date().setHours(0, 0, 0, 0);
    case "7d": return now - 7 * DAY;
    case "30d": return now - 30 * DAY;
    case "365d": return now - 365 * DAY;
    case "all": return 0;
  }
}

function topCount(items: string[], limit = 8): { label: string; value: number; color?: string }[] {
  const map = new Map<string, number>();
  items.forEach((x) => map.set(x, (map.get(x) || 0) + 1));
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, value], i) => ({ label, value, color: PALETTE[i % PALETTE.length] }));
}

export function AnalyticsSection() {
  const { toast } = useUI();
  const [range, setRange] = useState<RangeKey>("30d");
  const [auto, setAuto] = useState(true);
  const [data, setData] = useState<ANData>(() => getAnalytics());
  const [, setTick] = useState(0);

  const refresh = useCallback(() => { setData(getAnalytics()); setTick((t) => t + 1); }, []);

  useEffect(() => {
    const onUpdate = () => refresh();
    window.addEventListener("analytics-update", onUpdate);
    return () => window.removeEventListener("analytics-update", onUpdate);
  }, [refresh]);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [auto, refresh]);

  // notification when today's visits spike vs yesterday
  useEffect(() => {
    const sessions = Object.values(data.sessions);
    const startToday = new Date().setHours(0, 0, 0, 0);
    const today = sessions.filter((s) => s.start >= startToday).length;
    const yest = sessions.filter((s) => s.start >= startToday - DAY && s.start < startToday).length;
    if (today > 5 && today >= yest * 1.5 && yest > 0) {
      toast(`📈 ارتفاع في الزيارات اليوم: ${today} زيارة`, "success");
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = rangeStart(range);
  const a = useMemo(() => aggregate(data, start), [data, start]);

  const exportCSV = () => {
    const rows = [["type", "time", "path", "label", "kind", "sid", "vid"]];
    data.events.filter((e) => e.t >= start).forEach((e) => rows.push([e.type, new Date(e.t).toISOString(), e.path || "", e.label || "", e.kind || "", e.sid, e.vid]));
    download(rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"), "analytics.csv", "text/csv");
  };
  const exportJSON = () => download(JSON.stringify(data, null, 2), "analytics.json", "application/json");

  return (
    <div className="space-y-6">
      <SectionTitle
        title="الإحصائيات (Analytics)"
        desc="إحصائيات الموقع المباشرة. البيانات مخزّنة محليًا وتُحدّث تلقائيًا."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Btn variant="soft" className="text-xs" onClick={exportCSV}>⬇️ CSV</Btn>
            <Btn variant="soft" className="text-xs" onClick={exportJSON}>⬇️ JSON</Btn>
          </div>
        }
      />

      {/* Toolbar */}
      <Card className="!p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-bold text-slate-500">الفترة:</span>
            {RANGES.map(([k, l]) => (
              <button key={k} onClick={() => setRange(k)} className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${range === k ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /></span>
              {a.currentVisitors} متصل الآن
            </span>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500">
              <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="h-4 w-4 accent-[color:var(--brand)]" />
              تحديث تلقائي
            </label>
            <Btn variant="soft" className="!py-1.5 text-xs" onClick={refresh}>↻</Btn>
          </div>
        </div>
      </Card>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="👁" label="زيارات الفترة" value={a.visits.toLocaleString("ar")} sub={RANGES.find(([k]) => k === range)?.[1]} accent="#2563eb" />
        <StatCard icon="📊" label="مشاهدات الصفحات" value={a.pageviews.toLocaleString("ar")} accent="#06b6d4" />
        <StatCard icon="🟢" label="متصل الآن" value={a.currentVisitors.toLocaleString("ar")} accent="#10b981" />
        <StatCard icon="💳" label="المشترون" value={a.buyers.toLocaleString("ar")} accent="#f59e0b" />
      </div>

      {/* Visits over time */}
      <ChartCard title="الزيارات عبر الوقت" icon="📈">
        <LineChart data={a.series} />
      </ChartCard>

      {/* Period totals */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon="📅" label="اليوم" value={a.daily.toLocaleString("ar")} accent="#2563eb" />
        <StatCard icon="🗓" label="هذا الأسبوع" value={a.weekly.toLocaleString("ar")} accent="#06b6d4" />
        <StatCard icon="📆" label="هذا الشهر" value={a.monthly.toLocaleString("ar")} accent="#8b5cf6" />
        <StatCard icon="📈" label="هذه السنة" value={a.yearly.toLocaleString("ar")} accent="#10b981" />
        <StatCard icon="∑" label="الإجمالي الكلي" value={a.total.toLocaleString("ar")} accent="#ef4444" />
      </div>

      {/* Users + Devices */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="المستخدمون: جدد وعائدون" icon="👥">
          <Donut data={[{ label: "جدد", value: a.newUsers, color: "#2563eb" }, { label: "عائدون", value: a.returning, color: "#06b6d4" }]} />
        </ChartCard>
        <ChartCard title="الأجهزة" icon="📱">
          <Donut data={a.devices} />
        </ChartCard>
      </div>

      {/* Countries + Sources */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="الدول الأكثر زيارة" icon="🌍"><BarList data={a.countries} /></ChartCard>
        <ChartCard title="أفضل المصادر" icon="🔗"><BarList data={a.sources} /></ChartCard>
      </div>

      {/* Pages + Lessons */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="أكثر الصفحات زيارة" icon="📄"><BarList data={a.pages} /></ChartCard>
        <ChartCard title="أكثر الدروس مشاهدة" icon="🎓"><BarList data={a.lessons} /></ChartCard>
      </div>

      {/* Browsers + engagement */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="المتصفحات" icon="🌐"><BarList data={a.browsers} /></ChartCard>
        <ChartCard title="التفاعل" icon="⏱">
          <div className="grid grid-cols-2 gap-3">
            <Mini label="متوسط وقت البقاء" value={a.avgTime} />
            <Mini label="معدل الارتداد" value={`${a.bounce}%`} />
          </div>
        </ChartCard>
      </div>

      {/* Link clicks */}
      <ChartCard title="الضغطات على الروابط والأزرار" icon="🖱">
        <div className="grid grid-cols-3 gap-3">
          <Mini label="أزرار" value={a.clickButton.toLocaleString("ar")} icon="🔘" />
          <Mini label="روابط الدفع" value={a.clickPayment.toLocaleString("ar")} icon="💳" />
          <Mini label="سوشيال ميديا" value={a.clickSocial.toLocaleString("ar")} icon="📣" />
        </div>
        {a.topButtons.length > 0 && <div className="mt-4"><BarList data={a.topButtons} /></div>}
      </ChartCard>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-extrabold text-slate-900">إعادة تعيين الإحصائيات</h3>
            <p className="text-xs text-slate-400">يحذف كل البيانات (بما فيها البيانات التجريبية) ويبدأ التتبّع الحقيقي من الصفر.</p>
          </div>
          <Btn variant="danger" onClick={() => { if (window.confirm("حذف كل بيانات الإحصائيات؟")) { resetAnalytics(); refresh(); toast("تم إعادة تعيين الإحصائيات", "info"); } }}>♻️ إعادة تعيين</Btn>
        </div>
      </Card>
    </div>
  );
}

function Mini({ label, value, icon }: { label: string; value: string; icon?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
      {icon && <div className="mb-1 text-lg">{icon}</div>}
      <div className="font-display text-xl font-black text-slate-900">{value}</div>
      <div className="mt-0.5 text-[11px] font-bold text-slate-500">{label}</div>
    </div>
  );
}

// ---------- aggregation ----------
function aggregate(data: ANData, start: number) {
  const now = Date.now();
  const sessions = Object.values(data.sessions);
  const inRange = sessions.filter((s) => s.start >= start);
  const evInRange = data.events.filter((e) => e.t >= start);

  const startToday = new Date().setHours(0, 0, 0, 0);
  const countSessions = (from: number) => sessions.filter((s) => s.start >= from).length;

  // visits series (bucket by day across range, capped to 30 buckets)
  const rangeMs = start === 0 ? (sessions.length ? now - Math.min(...sessions.map((s) => s.start)) : DAY) : now - start;
  const days = Math.min(30, Math.max(1, Math.ceil(rangeMs / DAY)));
  const series: { label: string; value: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(now - i * DAY).setHours(0, 0, 0, 0);
    const dayEnd = dayStart + DAY;
    const value = sessions.filter((s) => s.start >= dayStart && s.start < dayEnd).length;
    const dt = new Date(dayStart);
    series.push({ label: `${dt.getDate()}/${dt.getMonth() + 1}`, value });
  }

  const pageviewEvents = evInRange.filter((e) => e.type === "pageview");
  const lessonEvents = evInRange.filter((e) => e.type === "lesson");
  const clickEvents = evInRange.filter((e) => e.type === "click");

  // bounce: sessions with a single pageview
  const pvBySid = new Map<string, number>();
  pageviewEvents.forEach((e) => pvBySid.set(e.sid, (pvBySid.get(e.sid) || 0) + 1));
  const bounceSessions = inRange.filter((s) => (pvBySid.get(s.sid) || 0) <= 1).length;
  const bounce = inRange.length ? Math.round((bounceSessions / inRange.length) * 100) : 0;

  // avg time on site
  const durations = inRange.map((s) => Math.max(0, s.last - s.start));
  const avgMs = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
  const avgMin = Math.floor(avgMs / 60000);
  const avgSec = Math.floor((avgMs % 60000) / 1000);

  const pageLabel = (e: ANEvent) => PATH_NAMES[e.path || ""] || e.path || "—";

  return {
    visits: inRange.length,
    pageviews: pageviewEvents.length,
    currentVisitors: sessions.filter((s) => s.last >= now - 120000).length || 1,
    buyers: data.buyers.length,
    daily: countSessions(startToday),
    weekly: countSessions(now - 7 * DAY),
    monthly: countSessions(now - 30 * DAY),
    yearly: countSessions(now - 365 * DAY),
    total: sessions.length,
    newUsers: inRange.filter((s) => s.isNew).length,
    returning: inRange.filter((s) => !s.isNew).length,
    devices: deviceData(inRange),
    countries: topCount(inRange.map((s) => s.country)),
    sources: topCount(inRange.map((s) => s.source)),
    browsers: topCount(inRange.map((s) => s.browser)),
    pages: topCount(pageviewEvents.map(pageLabel)),
    lessons: topCount(lessonEvents.map((e) => e.label || "—")),
    series,
    avgTime: `${avgMin}د ${avgSec}ث`,
    bounce,
    clickButton: clickEvents.filter((e) => e.kind === "button").length,
    clickPayment: clickEvents.filter((e) => e.kind === "payment").length,
    clickSocial: clickEvents.filter((e) => e.kind === "social").length,
    topButtons: topCount(clickEvents.filter((e) => e.kind === "button").map((e) => e.label || "زر"), 5),
  };
}

function deviceData(sessions: { device: string }[]) {
  const names: Record<string, string> = { mobile: "هاتف", tablet: "تابلت", desktop: "كمبيوتر" };
  const colors: Record<string, string> = { mobile: "#2563eb", tablet: "#f59e0b", desktop: "#10b981" };
  const map = new Map<string, number>();
  sessions.forEach((s) => map.set(s.device, (map.get(s.device) || 0) + 1));
  return [...map.entries()].map(([k, v]) => ({ label: names[k] || k, value: v, color: colors[k] || "#64748b" }));
}

function download(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
