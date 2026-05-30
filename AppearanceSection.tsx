import { useState } from "react";
import { useSite } from "../store/SiteContext";
import { Btn, TextInput } from "./ui";
import { SettingsSection } from "./sections/SettingsSection";
import { ChaptersSection } from "./sections/ChaptersSection";
import { MediaSection } from "./sections/MediaSection";
import { PagesSection } from "./sections/PagesSection";
import { AppearanceSection } from "./sections/AppearanceSection";
import { HomeSection } from "./sections/HomeSection";
import { LinksSection } from "./sections/LinksSection";
import { ButtonsSection } from "./sections/ButtonsSection";
import { PopupsSection } from "./sections/PopupsSection";
import { AnalyticsSection } from "./sections/AnalyticsSection";
import { CommunitySection } from "./sections/CommunitySection";
import { useEffect, useRef } from "react";
import { getRemainingLock, recordAttempt, MAX_ATTEMPTS, getGateState } from "./security";

function SaveIndicator() {
  const { data } = useSite();
  const [saved, setSaved] = useState(false);
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaved(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 1500);
  }, [data]);

  return (
    <span className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition sm:flex ${saved ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
      <span className={`h-2 w-2 rounded-full ${saved ? "bg-emerald-500" : "bg-slate-300"}`} />
      {saved ? "تم الحفظ ✓" : "حفظ تلقائي"}
    </span>
  );
}

type Tab = "chapters" | "analytics" | "community" | "media" | "pages" | "home" | "appearance" | "links" | "buttons" | "popups" | "settings";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "analytics", label: "الإحصائيات", icon: "📊" },
  { id: "chapters", label: "الفصول والدروس", icon: "📚" },
  { id: "community", label: "المجتمع", icon: "👥" },
  { id: "home", label: "الصفحة الرئيسية", icon: "🏠" },
  { id: "buttons", label: "الأزرار", icon: "🔘" },
  { id: "appearance", label: "المظهر والألوان", icon: "🎨" },
  { id: "media", label: "مكتبة الوسائط", icon: "🖼" },
  { id: "links", label: "الروابط", icon: "🔗" },
  { id: "popups", label: "النوافذ المنبثقة", icon: "🪧" },
  { id: "pages", label: "الصفحات", icon: "📄" },
  { id: "settings", label: "الإعدادات", icon: "⚙️" },
];

export function AdminApp({ onExit }: { onExit: () => void }) {
  const { isAuthed } = useSite();
  if (!isAuthed) return <AdminGate onExit={onExit} />;
  return <Dashboard onExit={onExit} />;
}

function AdminGate({ onExit }: { onExit: () => void }) {
  const { login } = useSite();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [lockMs, setLockMs] = useState(() => getRemainingLock());

  // tick down the lockout timer
  useEffect(() => {
    if (lockMs <= 0) return;
    const id = setInterval(() => {
      const rem = getRemainingLock();
      setLockMs(rem);
      if (rem <= 0) clearInterval(id);
    }, 500);
    return () => clearInterval(id);
  }, [lockMs]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (getRemainingLock() > 0) return;
    const ok = login(code.trim());
    recordAttempt(ok);
    if (!ok) {
      const st = getGateState();
      const remaining = Math.max(0, MAX_ATTEMPTS - st.fails);
      const lock = getRemainingLock();
      if (lock > 0) {
        setLockMs(lock);
        setError("");
      } else {
        setError(`رمز غير صحيح. المحاولات المتبقية: ${remaining}`);
      }
      setCode("");
    }
  };

  const locked = lockMs > 0;
  const lockSec = Math.ceil(lockMs / 1000);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 text-2xl shadow-lg">
            🔒
          </div>
          <h1 className="font-display text-xl font-black text-slate-900">دخول مقيّد</h1>
          <p className="mt-1 text-sm text-slate-500">أدخل رمز الوصول للمتابعة</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <TextInput
            type="password"
            value={code}
            autoFocus
            disabled={locked}
            placeholder="رمز الوصول"
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
          />
          {error && <p className="text-sm font-bold text-red-500">{error}</p>}
          {locked && (
            <p className="rounded-xl bg-red-50 p-3 text-center text-xs font-bold text-red-600">
              تم تجاوز عدد المحاولات. حاول مجددًا بعد {lockSec} ثانية.
            </p>
          )}
          <Btn type="submit" className="w-full" disabled={locked}>دخول →</Btn>
        </form>
        <button onClick={onExit} className="mt-4 w-full text-center text-xs text-slate-400 hover:text-slate-600">
          ← العودة للموقع
        </button>
      </div>
    </div>
  );
}

function Dashboard({ onExit }: { onExit: () => void }) {
  const { data, logout } = useSite();
  const [tab, setTab] = useState<Tab>("chapters");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen((o) => !o)} className="text-xl text-slate-500 lg:hidden">
              ☰
            </button>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-base shadow-md shadow-blue-200">
                ⚙️
              </span>
              <div>
                <div className="font-display text-sm font-black leading-tight text-slate-900">لوحة التحكم</div>
                <div className="text-[10px] text-slate-400">{data.settings.siteName}</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SaveIndicator />
            <Btn variant="soft" className="!py-2 text-xs" onClick={onExit}>👁 معاينة الموقع</Btn>
            <Btn variant="danger" className="!py-2 text-xs" onClick={logout}>خروج</Btn>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-3 py-5 md:px-6">
        {/* Sidebar */}
        {menuOpen && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setMenuOpen(false)} />
        )}
        <aside
          className={`fixed inset-y-0 right-0 z-50 w-64 transform bg-white p-4 shadow-2xl transition-transform lg:static lg:z-0 lg:block lg:w-56 lg:shrink-0 lg:translate-x-0 lg:rounded-2xl lg:border lg:border-slate-200 lg:p-3 lg:shadow-sm ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="mb-3 flex items-center justify-between lg:hidden">
            <span className="font-bold text-slate-700">القائمة</span>
            <button onClick={() => setMenuOpen(false)} className="text-xl text-slate-400">✕</button>
          </div>
          <nav className="space-y-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm font-bold transition ${
                  tab === t.id ? "bg-blue-600 text-white shadow-md shadow-blue-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span className="text-lg">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0 flex-1">
          {tab === "analytics" && <AnalyticsSection />}
          {tab === "community" && <CommunitySection />}
          {tab === "chapters" && <ChaptersSection />}
          {tab === "home" && <HomeSection />}
          {tab === "buttons" && <ButtonsSection />}
          {tab === "appearance" && <AppearanceSection />}
          {tab === "media" && <MediaSection />}
          {tab === "links" && <LinksSection />}
          {tab === "popups" && <PopupsSection />}
          {tab === "pages" && <PagesSection />}
          {tab === "settings" && <SettingsSection />}
        </main>
      </div>
    </div>
  );
}
