import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { SiteData, MediaItem } from "./types";
import { createSeedData } from "./seed";

const STORAGE_KEY = "yt-course-cms-v1";
const AUTH_KEY = "yt-course-cms-auth";

interface SiteContextValue {
  data: SiteData;
  mutate: (fn: (draft: SiteData) => void) => void;
  resetAll: () => void;
  exportData: () => void;
  importData: (json: string) => boolean;
  mediaUrl: (id: string) => string | undefined;
  // auth
  isAuthed: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  // paid access
  isUnlocked: boolean;
  unlock: (code: string) => boolean;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function loadData(): SiteData {
  const seed = createSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteData>;
      if (parsed && parsed.settings && Array.isArray(parsed.chapters)) {
        // merge with seed defaults so older saved data gains any new fields
        return {
          ...seed,
          ...parsed,
          settings: { ...seed.settings, ...parsed.settings },
          theme: { ...seed.theme, ...(parsed.theme || {}) },
          chapters: parsed.chapters,
          media: parsed.media ?? seed.media,
          pages: parsed.pages ?? seed.pages,
          learnPoints: parsed.learnPoints ?? seed.learnPoints,
          stats: parsed.stats ?? seed.stats,
          socials: parsed.socials ?? seed.socials,
          buttons: parsed.buttons && parsed.buttons.length ? parsed.buttons : seed.buttons,
          popups: parsed.popups ?? seed.popups,
          contactMessages: parsed.contactMessages ?? seed.contactMessages,
        } as SiteData;
      }
    }
  } catch {
    /* ignore */
  }
  return seed;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(loadData);
  const [isAuthed, setIsAuthed] = useState<boolean>(
    () => sessionStorage.getItem(AUTH_KEY) === "1"
  );

  // persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("تعذّر حفظ البيانات (قد تكون مساحة التخزين ممتلئة بسبب الصور).", e);
    }
  }, [data]);

  // apply theme (CSS variables + font) live
  useEffect(() => {
    const root = document.documentElement;
    const t = data.theme;
    if (t) {
      root.style.setProperty("--brand", t.primary);
      root.style.setProperty("--brand-dark", t.primaryDark);
      root.style.setProperty("--accent", t.accent);
      document.body.style.fontFamily = `"${t.font}", "Cairo", system-ui, sans-serif`;
    }
  }, [data.theme]);

  // sync across tabs (live update)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setData(JSON.parse(e.newValue));
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const mutate = useCallback((fn: (draft: SiteData) => void) => {
    setData((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh = createSeedData();
    setData(fresh);
  }, []);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const importData = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as SiteData;
      if (parsed && parsed.settings && Array.isArray(parsed.chapters)) {
        setData(parsed);
        return true;
      }
    } catch {
      /* ignore */
    }
    return false;
  }, []);

  const mediaUrl = useCallback(
    (id: string) => {
      if (!id) return undefined;
      const m: MediaItem | undefined = data.media.find((x) => x.id === id);
      return m?.dataUrl;
    },
    [data.media]
  );

  const login = useCallback(
    (password: string): boolean => {
      if (password === data.settings.adminPassword || password === data.settings.adminCode) {
        setIsAuthed(true);
        sessionStorage.setItem(AUTH_KEY, "1");
        return true;
      }
      return false;
    },
    [data.settings.adminPassword, data.settings.adminCode]
  );

  const logout = useCallback(() => {
    setIsAuthed(false);
    sessionStorage.removeItem(AUTH_KEY);
  }, []);

  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => localStorage.getItem("yt-course-unlocked") === "1"
  );
  const unlock = useCallback(
    (code: string): boolean => {
      if (code.trim() && code.trim() === data.settings.accessCode) {
        setIsUnlocked(true);
        localStorage.setItem("yt-course-unlocked", "1");
        import("../analytics/track").then((m) => m.trackUnlock()).catch(() => {});
        return true;
      }
      return false;
    },
    [data.settings.accessCode]
  );

  return (
    <SiteContext.Provider
      value={{ data, mutate, resetAll, exportData, importData, mediaUrl, isAuthed, login, logout, isUnlocked, unlock }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used within SiteProvider");
  return ctx;
}
