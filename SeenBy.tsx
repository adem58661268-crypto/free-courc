// ===================== ANALYTICS TRACKER =====================
// Lightweight, privacy-friendly, offline analytics stored in localStorage.
// No external services. Country is approximated from the browser timezone.

export type DeviceType = "mobile" | "tablet" | "desktop";

export interface ANSession {
  sid: string;
  vid: string;
  start: number;
  last: number;
  isNew: boolean; // first-ever session for this visitor
  device: DeviceType;
  browser: string;
  country: string;
  source: string;
}

export interface ANEvent {
  t: number;
  sid: string;
  vid: string;
  type: "pageview" | "click" | "unlock" | "lesson";
  path?: string;
  label?: string;
  kind?: string; // click subtype: button | payment | social
}

export interface ANData {
  events: ANEvent[];
  sessions: Record<string, ANSession>;
  buyers: string[]; // unique visitor ids who unlocked
  seeded?: boolean;
}

const KEY = "yt-course-analytics-v1";
const VID_KEY = "an_vid";
const KNOWN_KEY = "an_known";
const SID_KEY = "an_sid";
const MAX_EVENTS = 8000;

let currentSid = "";
let currentVid = "";

function uid(p = "id") {
  return `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function load(): ANData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as ANData;
      if (d && Array.isArray(d.events) && d.sessions) return d;
    }
  } catch {
    /* ignore */
  }
  return { events: [], sessions: {}, buyers: [] };
}

function save(d: ANData) {
  try {
    if (d.events.length > MAX_EVENTS) d.events = d.events.slice(-MAX_EVENTS);
    localStorage.setItem(KEY, JSON.stringify(d));
    window.dispatchEvent(new CustomEvent("analytics-update"));
  } catch {
    /* ignore */
  }
}

// ---------- detection ----------
function detectDevice(): DeviceType {
  const ua = navigator.userAgent;
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|Android.*Mobile|Windows Phone/i.test(ua)) return "mobile";
  return "desktop";
}

function detectBrowser(): string {
  const ua = navigator.userAgent;
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/SamsungBrowser/i.test(ua)) return "Samsung";
  if (/Chrome\//i.test(ua)) return "Chrome";
  if (/Firefox\//i.test(ua)) return "Firefox";
  if (/Safari\//i.test(ua)) return "Safari";
  return "أخرى";
}

const TZ_COUNTRY: Record<string, string> = {
  "Africa/Cairo": "مصر",
  "Asia/Riyadh": "السعودية",
  "Asia/Dubai": "الإمارات",
  "Asia/Kuwait": "الكويت",
  "Asia/Qatar": "قطر",
  "Asia/Bahrain": "البحرين",
  "Asia/Muscat": "عُمان",
  "Asia/Baghdad": "العراق",
  "Asia/Amman": "الأردن",
  "Asia/Beirut": "لبنان",
  "Asia/Damascus": "سوريا",
  "Asia/Jerusalem": "فلسطين",
  "Asia/Gaza": "فلسطين",
  "Asia/Hebron": "فلسطين",
  "Asia/Aden": "اليمن",
  "Africa/Casablanca": "المغرب",
  "Africa/Algiers": "الجزائر",
  "Africa/Tunis": "تونس",
  "Africa/Tripoli": "ليبيا",
  "Africa/Khartoum": "السودان",
  "Africa/Nouakchott": "موريتانيا",
  "Africa/Mogadishu": "الصومال",
  "Europe/London": "بريطانيا",
  "Europe/Paris": "فرنسا",
  "Europe/Berlin": "ألمانيا",
  "Europe/Madrid": "إسبانيا",
  "Europe/Istanbul": "تركيا",
  "America/New_York": "الولايات المتحدة",
  "America/Chicago": "الولايات المتحدة",
  "America/Los_Angeles": "الولايات المتحدة",
  "America/Toronto": "كندا",
  "Asia/Karachi": "باكستان",
  "Asia/Kolkata": "الهند",
  "Asia/Jakarta": "إندونيسيا",
  "Australia/Sydney": "أستراليا",
};

function detectCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
    if (tz) {
      // fallback by region prefix
      if (tz.startsWith("Africa/")) return "دولة أفريقية";
      if (tz.startsWith("Asia/")) return "دولة آسيوية";
      if (tz.startsWith("Europe/")) return "دولة أوروبية";
      if (tz.startsWith("America/")) return "الأمريكتان";
      if (tz.startsWith("Australia/")) return "أستراليا";
    }
  } catch {
    /* ignore */
  }
  return "غير معروف";
}

function detectSource(): string {
  const ref = document.referrer;
  if (!ref) return "مباشر";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (host.includes(location.hostname)) return "مباشر";
    if (/youtube|youtu\.be/.test(host)) return "يوتيوب";
    if (/google/.test(host)) return "جوجل";
    if (/facebook|fb\./.test(host)) return "فيسبوك";
    if (/instagram/.test(host)) return "إنستغرام";
    if (/t\.me|telegram/.test(host)) return "تيليجرام";
    if (/tiktok/.test(host)) return "تيك توك";
    if (/twitter|x\.com/.test(host)) return "تويتر/X";
    if (/whatsapp/.test(host)) return "واتساب";
    return host;
  } catch {
    return "مباشر";
  }
}

// ---------- session/visitor bootstrap ----------
function ensureVisitor(): string {
  let vid = "";
  try {
    vid = localStorage.getItem(VID_KEY) || "";
    if (!vid) {
      vid = uid("v");
      localStorage.setItem(VID_KEY, vid);
    }
  } catch {
    vid = uid("v");
  }
  return vid;
}

function ensureSession(d: ANData): string {
  let sid = "";
  try {
    sid = sessionStorage.getItem(SID_KEY) || "";
  } catch {
    /* ignore */
  }
  if (sid && d.sessions[sid]) {
    currentSid = sid;
    return sid;
  }
  sid = uid("s");
  try {
    sessionStorage.setItem(SID_KEY, sid);
  } catch {
    /* ignore */
  }
  const known = (() => {
    try {
      return localStorage.getItem(KNOWN_KEY) === "1";
    } catch {
      return false;
    }
  })();
  try {
    localStorage.setItem(KNOWN_KEY, "1");
  } catch {
    /* ignore */
  }
  const now = Date.now();
  d.sessions[sid] = {
    sid,
    vid: currentVid,
    start: now,
    last: now,
    isNew: !known,
    device: detectDevice(),
    browser: detectBrowser(),
    country: detectCountry(),
    source: detectSource(),
  };
  currentSid = sid;
  return sid;
}

let initialized = false;
export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  currentVid = ensureVisitor();
  const d = load();
  if (!d.seeded && d.events.length === 0) {
    seedDemo(d);
    d.seeded = true;
  }
  ensureSession(d);
  save(d);

  // heartbeat to keep "current visitors" fresh
  const beat = () => {
    const dd = load();
    if (dd.sessions[currentSid]) {
      dd.sessions[currentSid].last = Date.now();
      save(dd);
    }
  };
  setInterval(beat, 20000);
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") beat();
  });
}

// ---------- public trackers ----------
export function trackPageview(path: string, label?: string) {
  if (typeof window === "undefined") return;
  const d = load();
  if (!d.sessions[currentSid]) ensureSession(d);
  d.events.push({ t: Date.now(), sid: currentSid, vid: currentVid, type: "pageview", path, label });
  if (d.sessions[currentSid]) d.sessions[currentSid].last = Date.now();
  save(d);
}

export function trackClick(kind: string, label: string) {
  if (typeof window === "undefined") return;
  const d = load();
  d.events.push({ t: Date.now(), sid: currentSid, vid: currentVid, type: "click", kind, label });
  save(d);
}

export function trackLesson(label: string) {
  if (typeof window === "undefined") return;
  const d = load();
  d.events.push({ t: Date.now(), sid: currentSid, vid: currentVid, type: "lesson", label });
  save(d);
}

export function trackUnlock() {
  if (typeof window === "undefined") return;
  const d = load();
  d.events.push({ t: Date.now(), sid: currentSid, vid: currentVid, type: "unlock" });
  if (!d.buyers.includes(currentVid)) d.buyers.push(currentVid);
  save(d);
}

export function getAnalytics(): ANData {
  return load();
}

export function resetAnalytics() {
  const fresh: ANData = { events: [], sessions: {}, buyers: [], seeded: true };
  save(fresh);
}

// ---------- demo backfill (so charts look professional on first run) ----------
function seedDemo(d: ANData) {
  const now = Date.now();
  const DAY = 86400000;
  const countries = ["مصر", "السعودية", "الإمارات", "الجزائر", "المغرب", "العراق", "الأردن", "الكويت", "الولايات المتحدة"];
  const devices: DeviceType[] = ["mobile", "mobile", "mobile", "desktop", "tablet"];
  const browsers = ["Chrome", "Chrome", "Safari", "Firefox", "Edge", "Samsung"];
  const sources = ["يوتيوب", "جوجل", "مباشر", "إنستغرام", "تيليجرام", "فيسبوك", "تيك توك"];
  const paths = ["/", "/learn", "/p/about", "/p/contact", "/start"];

  for (let day = 29; day >= 0; day--) {
    const base = now - day * DAY;
    const visits = 25 + Math.floor(Math.random() * 60) + (day < 7 ? 25 : 0);
    for (let v = 0; v < visits; v++) {
      const t = base + Math.floor(Math.random() * DAY);
      const sid = uid("s");
      const vid = uid("v");
      const isNew = Math.random() < 0.6;
      d.sessions[sid] = {
        sid, vid, start: t, last: t + Math.floor(Math.random() * 600000),
        isNew,
        device: devices[Math.floor(Math.random() * devices.length)],
        browser: browsers[Math.floor(Math.random() * browsers.length)],
        country: countries[Math.floor(Math.random() * countries.length)],
        source: sources[Math.floor(Math.random() * sources.length)],
      };
      const views = 1 + Math.floor(Math.random() * 4);
      for (let p = 0; p < views; p++) {
        d.events.push({ t: t + p * 30000, sid, vid, type: "pageview", path: paths[Math.floor(Math.random() * paths.length)] });
      }
      if (Math.random() < 0.4) d.events.push({ t: t + 60000, sid, vid, type: "lesson", label: `الدرس ${1 + Math.floor(Math.random() * 8)}` });
      if (Math.random() < 0.3) d.events.push({ t: t + 70000, sid, vid, type: "click", kind: "button", label: "ابدأ الكورس الآن" });
      if (Math.random() < 0.12) d.events.push({ t: t + 80000, sid, vid, type: "click", kind: "social", label: "يوتيوب" });
      if (Math.random() < 0.06) {
        d.events.push({ t: t + 90000, sid, vid, type: "click", kind: "payment", label: "اشترك الآن" });
        if (Math.random() < 0.5) { d.events.push({ t: t + 95000, sid, vid, type: "unlock" }); if (!d.buyers.includes(vid)) d.buyers.push(vid); }
      }
    }
  }
}
