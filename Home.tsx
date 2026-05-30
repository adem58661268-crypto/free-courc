import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import type { CommunityData, CUser, Role } from "./types";
import { emptyCommunity } from "./types";
import { AVATAR_COLORS, AVATAR_EMOJIS, randomFrom } from "./emoji";

/**
 * Real-time community store.
 * - Persists to localStorage.
 * - Broadcasts changes instantly across tabs/windows via BroadcastChannel
 *   (with a `storage` event fallback). Swap this layer for Supabase/Firebase
 *   Realtime later without touching the UI components.
 */

const DATA_KEY = "community-data-v1";
const ME_KEY = "community-me-v1";
const ONLINE_WINDOW = 35000; // ms considered "online"
const HEARTBEAT = 12000;

function uid(p = "c") {
  return `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadData(): CommunityData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const d = JSON.parse(raw) as CommunityData;
      if (d && Array.isArray(d.users)) return { ...emptyCommunity(), ...d, settings: { ...emptyCommunity().settings, ...d.settings } };
    }
  } catch {
    /* ignore */
  }
  return emptyCommunity();
}

interface Ctx {
  data: CommunityData;
  me: CUser | null;
  onlineIds: string[];
  mutate: (fn: (d: CommunityData) => void) => void;
  createProfile: (name: string, avatar: string, color: string, avatarImage?: string) => void;
  updateProfile: (patch: Partial<Pick<CUser, "name" | "avatar" | "color" | "avatarImage">>) => void;
  isOnline: (userId: string) => boolean;
  userById: (id: string) => CUser | undefined;
  filterWords: (text: string) => string;
}

const CommunityContext = createContext<Ctx | null>(null);

let channel: BroadcastChannel | null = null;
try {
  channel = "BroadcastChannel" in window ? new BroadcastChannel("community-rt") : null;
} catch {
  channel = null;
}

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CommunityData>(loadData);
  const [meId, setMeId] = useState<string>(() => localStorage.getItem(ME_KEY) || "");
  const [, force] = useState(0);
  const dataRef = useRef(data);
  dataRef.current = data;

  const persist = useCallback((next: CommunityData, broadcast = true) => {
    dataRef.current = next;
    setData(next);
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota */
    }
    if (broadcast && channel) channel.postMessage({ type: "sync" });
  }, []);

  const reload = useCallback(() => {
    const fresh = loadData();
    dataRef.current = fresh;
    setData(fresh);
  }, []);

  // realtime listeners
  useEffect(() => {
    const onMsg = () => reload();
    const onStorage = (e: StorageEvent) => { if (e.key === DATA_KEY) reload(); };
    if (channel) channel.addEventListener("message", onMsg);
    window.addEventListener("storage", onStorage);
    return () => {
      if (channel) channel.removeEventListener("message", onMsg);
      window.removeEventListener("storage", onStorage);
    };
  }, [reload]);

  const mutate = useCallback((fn: (d: CommunityData) => void) => {
    const draft = structuredClone(dataRef.current);
    fn(draft);
    persist(draft);
  }, [persist]);

  // heartbeat presence
  useEffect(() => {
    if (!meId) return;
    const beat = () => {
      const draft = structuredClone(dataRef.current);
      const u = draft.users.find((x) => x.id === meId);
      if (u) {
        u.lastSeen = Date.now();
        persist(draft, false); // local + storage, light broadcast
        if (channel) channel.postMessage({ type: "sync" });
      }
    };
    beat();
    const id = setInterval(beat, HEARTBEAT);
    const onVis = () => { if (document.visibilityState === "visible") beat(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [meId, persist]);

  // tick to refresh online indicators
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 10000);
    return () => clearInterval(id);
  }, []);

  const createProfile = useCallback((name: string, avatar: string, color: string, avatarImage?: string) => {
    const id = uid("u");
    const user: CUser = {
      id, name: name.trim() || "عضو", avatar: avatar || randomFrom(AVATAR_EMOJIS), avatarImage,
      color: color || randomFrom(AVATAR_COLORS), role: "member", banned: false,
      lastSeen: Date.now(), createdAt: Date.now(),
    };
    const draft = structuredClone(dataRef.current);
    draft.users.push(user);
    persist(draft);
    localStorage.setItem(ME_KEY, id);
    setMeId(id);
  }, [persist]);

  const updateProfile = useCallback((patch: Partial<Pick<CUser, "name" | "avatar" | "color">>) => {
    mutate((d) => {
      const u = d.users.find((x) => x.id === meId);
      if (u) Object.assign(u, patch);
    });
  }, [mutate, meId]);

  const me = data.users.find((u) => u.id === meId) || null;

  const isOnline = useCallback((userId: string) => {
    const u = dataRef.current.users.find((x) => x.id === userId);
    return !!u && Date.now() - u.lastSeen < ONLINE_WINDOW;
  }, []);

  const onlineIds = data.users.filter((u) => Date.now() - u.lastSeen < ONLINE_WINDOW).map((u) => u.id);

  const userById = useCallback((id: string) => dataRef.current.users.find((u) => u.id === id), []);

  const filterWords = useCallback((text: string) => {
    let out = text;
    for (const w of dataRef.current.settings.blockedWords) {
      if (!w.trim()) continue;
      const re = new RegExp(w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      out = out.replace(re, "*".repeat(Math.max(3, w.trim().length)));
    }
    return out;
  }, []);

  return (
    <CommunityContext.Provider value={{ data, me, onlineIds, mutate, createProfile, updateProfile, isOnline, userById, filterWords }}>
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity(): Ctx {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error("useCommunity must be used within CommunityProvider");
  return ctx;
}

export function canModerate(role?: Role) {
  return role === "moderator" || role === "admin";
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "الآن";
  if (m < 60) return `قبل ${m} د`;
  const h = Math.floor(m / 60);
  if (h < 24) return `قبل ${h} س`;
  const d = Math.floor(h / 24);
  if (d < 7) return `قبل ${d} يوم`;
  return new Date(ts).toLocaleDateString("ar");
}

export { uid as cuid };
