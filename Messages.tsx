// Admin login security: attempt limiting, lockout delay, and attempt logging.
// All stored locally. Swap to a backend later if needed.

const STATE_KEY = "admin-gate-state";
const LOG_KEY = "admin-gate-log";

export interface GateState {
  fails: number;
  lockedUntil: number; // timestamp
}

export interface AttemptLog {
  ts: number;
  ok: boolean;
}

export const MAX_ATTEMPTS = 5;
const LOCK_BASE_MS = 30000; // base lock after exceeding attempts (grows per extra fail)

export function getGateState(): GateState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw) as GateState;
  } catch {
    /* ignore */
  }
  return { fails: 0, lockedUntil: 0 };
}

function saveGateState(s: GateState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function getRemainingLock(): number {
  const s = getGateState();
  return Math.max(0, s.lockedUntil - Date.now());
}

export function recordAttempt(ok: boolean) {
  // append to log (capped)
  try {
    const raw = localStorage.getItem(LOG_KEY);
    const log: AttemptLog[] = raw ? JSON.parse(raw) : [];
    log.push({ ts: Date.now(), ok });
    localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-100)));
  } catch {
    /* ignore */
  }

  const s = getGateState();
  if (ok) {
    saveGateState({ fails: 0, lockedUntil: 0 });
    return;
  }
  const fails = s.fails + 1;
  let lockedUntil = 0;
  if (fails >= MAX_ATTEMPTS) {
    // exponential-ish growth: each fail beyond the limit increases lock time
    const over = fails - MAX_ATTEMPTS + 1;
    lockedUntil = Date.now() + LOCK_BASE_MS * over;
  }
  saveGateState({ fails, lockedUntil });
}

export function getAttemptLog(): AttemptLog[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? (JSON.parse(raw) as AttemptLog[]) : [];
  } catch {
    return [];
  }
}

export function clearAttemptLog() {
  try {
    localStorage.removeItem(LOG_KEY);
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}
