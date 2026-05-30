import { useSite } from "../store/SiteContext";
import { IconView, Logo } from "../components/IconView";
import { ActionButton } from "./ActionButton";
import { ContactForm } from "./ContactForm";
import { getYouTubeEmbedUrl } from "../utils/youtube";
import { trackClick } from "../analytics/track";
// Imported so Vite bundles & inlines it (base64) → works on any host/subpath incl. GitHub Pages.
import heroDefault from "../../public/images/hero-blue.jpg";

function IntroVideo() {
  const { data } = useSite();
  const s = data.settings;
  if (!s.introVideoEnabled) return null;
  const embed = getYouTubeEmbedUrl(s.introVideoUrl);
  if (!embed) return null;
  const widthClass = s.introVideoWidth === "full" ? "max-w-full" : s.introVideoWidth === "medium" ? "max-w-xl" : "max-w-3xl";

  return (
    <section className="mb-16">
      {s.introVideoTitle && (
        <h2 className="font-display mb-5 text-center text-2xl font-black text-slate-900 md:text-3xl">{s.introVideoTitle}</h2>
      )}
      <div className={`mx-auto ${widthClass} overflow-hidden rounded-3xl border border-slate-200 bg-black shadow-xl`}>
        <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
          <iframe className="absolute inset-0 h-full w-full" src={embed} title={s.introVideoTitle || "intro"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      </div>
    </section>
  );
}

export function Home({ navigate }: { navigate: (hash: string) => void }) {
  const { data, mediaUrl } = useSite();
  const s = data.settings;
  const heroUrl = mediaUrl(s.heroImageId) || heroDefault;
  const menuPages = data.pages.filter((p) => p.published && p.showInMenu !== false);
  const heroButtons = data.buttons.filter((b) => b.slot === "hero" && b.visible);
  const extraButtons = data.buttons.filter((b) => b.slot === "extra" && b.visible);
  const ctaButtons = data.buttons.filter((b) => b.slot === "cta" && b.visible);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <button onClick={() => navigate("#/")} className="flex items-center gap-2.5">
            <Logo kind={s.logoKind} value={s.logoValue} />
            <div className="text-right">
              <div className="font-display text-sm font-black leading-tight text-slate-900">{s.siteName}</div>
              <div className="text-[10px] font-bold text-[color:var(--brand)]">منصة تعليمية</div>
            </div>
          </button>
          <div className="flex items-center gap-1.5">
            {menuPages.map((p) => (
              <button key={p.id} onClick={() => navigate(`#/p/${p.slug}`)} className="hidden rounded-lg px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-100 sm:block">
                {p.title}
              </button>
            ))}
            <button onClick={() => navigate("#/start")} className="rounded-xl bg-[color:var(--brand)] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-90">
              ابدأ التعلم ←
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${heroUrl}')` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/80 to-slate-950/95" />
        <div className="relative z-10 mx-auto max-w-5xl px-5 py-20 text-center md:py-28">
          {s.heroBadge && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-5 py-2 text-xs font-bold tracking-widest text-cyan-200 backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              {s.heroBadge}
            </div>
          )}
          <h1 className="font-display mb-5 text-4xl font-black leading-[1.2] text-white drop-shadow-lg md:text-6xl">{s.courseTitle}</h1>
          <p className="mx-auto mb-3 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg">{s.courseSubtitle}</p>
          <p className="mx-auto mb-10 max-w-xl text-sm font-medium text-cyan-300/90">{s.courseTagline}</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            {heroButtons.map((b) => <ActionButton key={b.id} cfg={b} />)}
            <a href="#curriculum" className="rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-base font-extrabold text-white backdrop-blur transition hover:bg-white/20">
              {s.secondaryBtnLabel}
            </a>
          </div>

          {data.stats.length > 0 && (
            <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {data.stats.map((st) => (
                <div key={st.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 backdrop-blur">
                  <div className="mb-1 text-xl">{st.icon}</div>
                  <div className="font-display text-2xl font-black md:text-3xl" style={{ color: st.color }}>{st.number}</div>
                  <div className="mt-1 text-[11px] text-slate-300 md:text-xs">{st.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-6">
        {s.introVideoEnabled && s.introVideoPosition === "top" && <div className="mt-16"><IntroVideo /></div>}

        {/* ABOUT */}
        <section className="relative -mt-12 mb-16">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 md:p-10">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <div className="mb-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[color:var(--brand)]">{s.aboutBadge}</div>
                <h2 className="font-display mb-4 text-2xl font-black leading-snug text-slate-900 md:text-3xl">{s.aboutTitle}</h2>
                <p className="mb-4 text-[15px] leading-loose text-slate-600">{s.aboutText1}</p>
                <p className="text-[15px] font-semibold leading-loose text-slate-800">{s.aboutText2}</p>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-[color:var(--brand)] to-[color:var(--brand-dark)] p-7 text-white shadow-lg">
                <h3 className="font-display mb-5 text-lg font-extrabold">لماذا هذا الكورس؟</h3>
                <ul className="space-y-4">
                  {[["🎯", "محتوى مركّز بلا حشو", "كل معلومة قابلة للتطبيق مباشرة على قناتك."], ["🔑", "أسرار الخوارزمية", "ما لا يعرفه أغلب المبتدئين عن كيفية الانتشار."], ["📈", "نتائج أسرع", "اختصر سنوات التجربة والخطأ إلى أسابيع."]].map(([icon, t, d]) => (
                    <li key={t} className="flex gap-3"><span className="text-2xl">{icon}</span><div><div className="font-bold">{t}</div><div className="text-sm text-white/80">{d}</div></div></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {s.introVideoEnabled && s.introVideoPosition === "about" && <IntroVideo />}

        {/* Extra buttons strip */}
        {extraButtons.length > 0 && (
          <section className="mb-16 flex flex-wrap items-center justify-center gap-3">
            {extraButtons.map((b) => <ActionButton key={b.id} cfg={b} />)}
          </section>
        )}

        {/* WHAT YOU'LL LEARN */}
        {data.learnPoints.length > 0 && (
          <section className="mb-16">
            <div className="mb-8 text-center">
              <div className="mb-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[color:var(--brand)]">ماذا ستتعلم</div>
              <h2 className="font-display text-2xl font-black text-slate-900 md:text-3xl">مهارات احترافية تصنع الفرق</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.learnPoints.map((p) => (
                <div key={p.id} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">{p.icon}</span>
                  <h3 className="font-display mb-2 text-lg font-extrabold text-slate-900">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CURRICULUM */}
        <section id="curriculum" className="mb-16 scroll-mt-20">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[color:var(--brand)]">محتوى الكورس</div>
            <h2 className="font-display text-2xl font-black text-slate-900 md:text-3xl">المنهج الكامل — {data.chapters.length} فصلًا</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">نظرة عامة على فصول الكورس.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.chapters.map((c, i) => (
              <div key={c.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-right shadow-sm">
                <div className="mb-4 flex items-start justify-between">
                  <IconView icon={c.icon} />
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-black text-slate-400">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="font-display mb-1.5 text-base font-extrabold leading-snug text-slate-900">{c.title}</h3>
                <p className="mb-2 flex-1 text-xs leading-relaxed text-slate-500">{c.subtitle}</p>
                <span className="text-[11px] font-bold text-slate-400">{c.lessons.length} دروس</span>
              </div>
            ))}
          </div>
        </section>

        {s.introVideoEnabled && s.introVideoPosition === "bottom" && <IntroVideo />}

        {/* CTA */}
        <section className="mb-16">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[color:var(--brand)] to-slate-900 p-10 text-center shadow-2xl md:p-14">
            <div className="bg-grid absolute inset-0 opacity-30" />
            <div className="relative z-10">
              <h2 className="font-display mb-4 text-2xl font-black text-white md:text-4xl">{s.ctaTitle}</h2>
              <p className="mx-auto mb-8 max-w-xl text-white/80">{s.ctaText}</p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {ctaButtons.map((b) => <ActionButton key={b.id} cfg={b} />)}
              </div>
            </div>
          </div>
        </section>

        {/* Contact form (also a hidden admin entrance) */}
        <ContactForm navigate={navigate} />
      </main>

      <Footer navigate={navigate} />
    </div>
  );
}

export function Footer({ navigate }: { navigate: (hash: string) => void }) {
  const { data } = useSite();
  const pages = data.pages.filter((p) => p.published);
  const s = data.settings;
  return (
    <footer className="border-t border-slate-200 bg-white py-10 text-center">
      <div className="mb-3 flex items-center justify-center gap-2">
        <Logo kind={s.logoKind} value={s.logoValue} size={32} />
        <span className="font-display font-black text-slate-800">{s.siteName}</span>
      </div>
      {s.siteDescription && <p className="mx-auto mb-4 max-w-md text-sm text-slate-500">{s.siteDescription}</p>}
      {data.socials.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          {data.socials.map((so) => (
            <a key={so.id} href={so.url} target="_blank" rel="noreferrer" title={so.label} onClick={() => trackClick("social", so.label)} className="flex h-10 w-10 items-center justify-center rounded-full text-lg text-white shadow-sm transition hover:scale-110" style={{ background: so.color }}>
              {so.icon}
            </a>
          ))}
        </div>
      )}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {pages.map((p) => (
          <button key={p.id} onClick={() => navigate(`#/p/${p.slug}`)} className="text-xs text-slate-500 hover:text-[color:var(--brand)]">{p.title}</button>
        ))}
      </div>
      <p className="text-xs text-slate-400">{s.footerText || `${s.courseTitle} — 2026`}</p>
    </footer>
  );
}
