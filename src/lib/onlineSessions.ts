import { StudentOnlineSession } from '../types';
import { getSupabaseClient, getStoredSupabaseConfig, isSupabaseConfigured } from './supabase';

export const HEARTBEAT_INTERVAL_MS = 35_000;
export const INACTIVITY_TIMEOUT_MS = 120_000; // 2 minutes
export const ACTIVE_SESSION_STORAGE_KEY = 'umeed_active_online_session';
export const ONLINE_SESSIONS_STORAGE_KEY = 'umeed_local_online_sessions';
export const SESSION_UPDATED_EVENT = 'umeed:online-sessions-updated';

const uzbekMonths = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
];

const englishShortMonths = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const pad = (value: number) => String(value).padStart(2, '0');

export const toLocalDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const isSessionEffectivelyOnline = (
  session: StudentOnlineSession,
  nowMs: number = Date.now()
): boolean => {
  if (!session.is_online || session.ended_at) return false;
  const lastActiveMs = Date.parse(session.last_active_at);
  if (Number.isNaN(lastActiveMs)) return false;
  return nowMs - lastActiveMs <= INACTIVITY_TIMEOUT_MS;
};

export const getEffectiveSessionEndMs = (
  session: StudentOnlineSession,
  nowMs: number = Date.now()
): number => {
  if (session.ended_at) {
    const endMs = Date.parse(session.ended_at);
    if (!Number.isNaN(endMs)) return endMs;
  }
  if (isSessionEffectivelyOnline(session, nowMs)) {
    return nowMs;
  }
  const lastActiveMs = Date.parse(session.last_active_at);
  return Number.isNaN(lastActiveMs) ? Date.parse(session.started_at) : lastActiveMs;
};

export const getSessionDurationSeconds = (
  session: StudentOnlineSession,
  nowMs: number = Date.now()
): number => {
  const startMs = Date.parse(session.started_at);
  if (Number.isNaN(startMs)) return Math.max(0, session.duration_seconds || 0);
  const endMs = getEffectiveSessionEndMs(session, nowMs);
  return Math.max(0, Math.floor((endMs - startMs) / 1000));
};

export const formatDuration = (seconds: number, language: 'uz' | 'en'): string => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const totalMinutes = Math.floor(safeSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (safeSeconds === 0) {
    return language === 'uz' ? '0 daqiqa' : '0 min';
  }
  if (totalMinutes < 1) {
    return language === 'uz' ? '< 1 daqiqa' : '< 1 min';
  }
  if (hours === 0) {
    return language === 'uz' ? `${minutes} daqiqa` : `${minutes} min`;
  }
  if (minutes === 0) {
    return language === 'uz' ? `${hours} soat` : `${hours}h`;
  }
  return language === 'uz' ? `${hours} soat ${minutes} daqiqa` : `${hours}h ${minutes}m`;
};

const formatDayMonth = (date: Date, language: 'uz' | 'en'): string =>
  language === 'uz'
    ? `${date.getDate()}-${uzbekMonths[date.getMonth()]}`
    : `${englishShortMonths[date.getMonth()]} ${date.getDate()}`;

const formatTimeHM = (date: Date): string =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatSessionRange = (
  session: StudentOnlineSession,
  language: 'uz' | 'en',
  nowMs: number = Date.now()
): string => {
  const startDate = new Date(session.started_at);
  if (Number.isNaN(startDate.getTime())) return '—';

  const online = isSessionEffectivelyOnline(session, nowMs);
  const endMs = getEffectiveSessionEndMs(session, nowMs);
  const endDate = new Date(endMs);
  const durationLabel = formatDuration(getSessionDurationSeconds(session, nowMs), language);

  const datePrefix = formatDayMonth(startDate, language);
  const startTime = formatTimeHM(startDate);

  if (online) {
    const untilNow = language === 'uz' ? 'Hozirgacha' : 'Present';
    return `${datePrefix}, ${startTime} — ${untilNow} (${durationLabel})`;
  }

  const endTime = formatTimeHM(endDate);
  const sameDay = toLocalDateKey(startDate) === toLocalDateKey(endDate);
  const endLabel = sameDay ? endTime : `${formatDayMonth(endDate, language)}, ${endTime}`;
  return `${datePrefix}, ${startTime} — ${endLabel} (${durationLabel})`;
};

export const formatLastSeen = (
  timestamp: string | null | undefined,
  language: 'uz' | 'en'
): string => {
  if (!timestamp) {
    return language === 'uz' ? 'Hali kirmagan' : 'Never logged in';
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '—';

  const now = new Date();
  const isToday = toLocalDateKey(date) === toLocalDateKey(now);
  const time = formatTimeHM(date);

  if (isToday) {
    return language === 'uz' ? `Bugun, ${time}` : `Today, ${time}`;
  }
  return `${formatDayMonth(date, language)}, ${time}`;
};

export const readLocalOnlineSessions = (): StudentOnlineSession[] => {
  try {
    const raw = localStorage.getItem(ONLINE_SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const writeLocalOnlineSessions = (sessions: StudentOnlineSession[]): void => {
  try {
    localStorage.setItem(ONLINE_SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // ignore storage errors
  }
};

export interface ActiveSessionRef {
  id: string;
  studentId: string;
  startedAt: string;
  isSupabasePersisted: boolean;
  accessToken?: string;
}

export const getStoredActiveSession = (): ActiveSessionRef | null => {
  try {
    const raw = sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.id && parsed?.studentId) return parsed;
  } catch {
    // ignore
  }
  return null;
};

export const setStoredActiveSession = (ref: ActiveSessionRef | null): void => {
  try {
    if (!ref) sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    else sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(ref));
  } catch {
    // ignore
  }
};

/**
 * Closes the currently active online session both locally and in Supabase
 * (can be awaited before logout or invoked synchronously with keepalive during unload).
 */
export const closeActiveStudentSession = async (
  studentId: string,
  options?: { keepalive?: boolean; endedAtIso?: string }
): Promise<void> => {
  const active = getStoredActiveSession();
  const nowIso = options?.endedAtIso || new Date().toISOString();
  const nowMs = Date.parse(nowIso);

  const localSessions = readLocalOnlineSessions();
  let updated = false;
  const nextSessions = localSessions.map(session => {
    const matchesTarget = active?.id
      ? session.id === active.id
      : session.student_id === studentId && session.is_online && !session.ended_at;

    if (!matchesTarget) return session;
    updated = true;
    const startMs = Date.parse(session.started_at);
    const safeEndIso = !Number.isNaN(startMs) && nowMs < startMs ? session.started_at : nowIso;
    const durationSeconds = !Number.isNaN(startMs)
      ? Math.max(0, Math.floor((Date.parse(safeEndIso) - startMs) / 1000))
      : session.duration_seconds;

    return {
      ...session,
      last_active_at: safeEndIso,
      ended_at: safeEndIso,
      duration_seconds: durationSeconds,
      is_online: false
    };
  });

  if (updated) {
    writeLocalOnlineSessions(nextSessions);
    window.dispatchEvent(new CustomEvent(SESSION_UPDATED_EVENT));
  }

  setStoredActiveSession(null);

  if (!active?.isSupabasePersisted) return;

  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured()) return;

  const startMs = Date.parse(active.startedAt);
  const safeEndIso = !Number.isNaN(startMs) && nowMs < startMs ? active.startedAt : nowIso;
  const durationSeconds = !Number.isNaN(startMs)
    ? Math.max(0, Math.floor((Date.parse(safeEndIso) - startMs) / 1000))
    : 0;

  if (options?.keepalive) {
    try {
      const config = getStoredSupabaseConfig();
      const accessToken = active.accessToken;
      if (config.url && config.anonKey && accessToken) {
        const endpoint = `${config.url.replace(/\/+$/, '')}/rest/v1/student_online_sessions?id=eq.${encodeURIComponent(active.id)}`;
        void fetch(endpoint, {
          method: 'PATCH',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
            apikey: config.anonKey,
            Authorization: `Bearer ${accessToken}`,
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
            last_active_at: safeEndIso,
            ended_at: safeEndIso,
            duration_seconds: durationSeconds,
            is_online: false
          })
        });
      }
    } catch {
      // ignore keepalive failure
    }
    return;
  }

  try {
    await supabase
      .from('student_online_sessions')
      .update({
        last_active_at: safeEndIso,
        ended_at: safeEndIso,
        duration_seconds: durationSeconds,
        is_online: false
      })
      .eq('id', active.id);
  } catch {
    // ignore
  }
};
