import { useSite } from "../store/SiteContext";
import { useUI } from "../store/UIContext";
import { trackClick } from "../analytics/track";
import type { ButtonAction, ButtonConfig, BtnSize, BtnAnim } from "../store/types";

const sizeClass: Record<BtnSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
  xl: "px-10 py-5 text-lg",
};

const animClass: Record<BtnAnim, string> = {
  none: "hover:scale-105",
  pulse: "animate-pulse hover:scale-105",
  bounce: "animate-bounce",
  float: "animate-floaty hover:scale-105",
  shine: "btn-shine hover:scale-105",
};

/** Resolve & run any button action across the whole site. */
export function useRunAction() {
  const { data } = useSite();
  const ui = useUI();

  const go = (hash: string) => {
    window.location.hash = hash;
    window.scrollTo({ top: 0 });
  };
  const openUrl = (url?: string) => {
    if (url) window.open(url, "_blank", "noopener");
    else ui.toast("لم يتم تحديد رابط لهذا الزر", "error");
  };

  return (action: ButtonAction) => {
    switch (action.type) {
      case "start":
        go("#/learn");
        break;
      case "external":
        openUrl(action.url);
        break;
      case "download":
        openUrl(action.url);
        break;
      case "payment":
        openUrl(action.url || data.settings.paymentUrl);
        break;
      case "page":
        if (action.targetId) go(`#/p/${action.targetId}`);
        break;
      case "chapter":
        if (action.targetId) go(`#/learn?c=${action.targetId}`);
        break;
      case "lesson": {
        const ch = data.chapters.find((c) => c.lessons.some((l) => l.id === action.targetId));
        if (ch) go(`#/learn?c=${ch.id}&l=${action.targetId}`);
        break;
      }
      case "social": {
        const so = data.socials.find((s) => s.id === action.targetId);
        openUrl(so?.url);
        break;
      }
      case "popup":
        if (action.targetId) ui.openPopup(action.targetId);
        break;
      case "video":
        if (action.url) ui.openVideo(action.url);
        else ui.toast("لم يتم تحديد فيديو", "error");
        break;
    }
  };
}

export function ActionButton({ cfg, className = "" }: { cfg: ButtonConfig; className?: string }) {
  const run = useRunAction();
  if (!cfg.visible) return null;

  const onClick = () => {
    const kind = cfg.action.type === "payment" ? "payment" : cfg.action.type === "social" ? "social" : "button";
    trackClick(kind, cfg.label);
    run(cfg.action);
  };

  return (
    <button
      onClick={onClick}
      style={{ background: cfg.bgColor, color: cfg.textColor }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold shadow-xl transition ${sizeClass[cfg.size]} ${animClass[cfg.animation]} ${className}`}
    >
      {cfg.icon && <span>{cfg.icon}</span>}
      {cfg.label}
      <span>←</span>
    </button>
  );
}

/** Human-readable description of an action (for admin). */
export function describeAction(action: ButtonAction, data: ReturnType<typeof useSite>["data"]): string {
  switch (action.type) {
    case "start": return "بدء الكورس";
    case "external": return `رابط خارجي`;
    case "download": return "تحميل ملف";
    case "payment": return "صفحة الدفع";
    case "page": return `صفحة: ${data.pages.find((p) => p.slug === action.targetId)?.title || "—"}`;
    case "chapter": return `فصل: ${data.chapters.find((c) => c.id === action.targetId)?.title || "—"}`;
    case "lesson": {
      for (const c of data.chapters) {
        const l = c.lessons.find((x) => x.id === action.targetId);
        if (l) return `درس: ${l.title}`;
      }
      return "درس: —";
    }
    case "social": return `تواصل: ${data.socials.find((s) => s.id === action.targetId)?.label || "—"}`;
    case "popup": return `نافذة: ${data.popups.find((p) => p.id === action.targetId)?.title || "—"}`;
    case "video": return "تشغيل فيديو";
  }
}
