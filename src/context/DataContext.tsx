import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Course,
  Group,
  AttendanceRecord,
  AttendanceStatus,
  PaymentRecord,
  PaymentStatus,
  NewsItem,
  ResourceItem,
  Quiz,
  QuizSubmission,
  LeaderboardEntry,
  UserProfile,
  StudentOnlineSession
} from '../types';
import { COURSES } from '../lib/courses';
import {
  INITIAL_GROUPS,
  INITIAL_ATTENDANCE,
  INITIAL_PAYMENTS,
  INITIAL_NEWS,
  INITIAL_RESOURCES,
  INITIAL_QUIZZES,
  INITIAL_SUBMISSIONS,
  INITIAL_TOKENS,
  INITIAL_ONLINE_SESSIONS
} from '../lib/mockData';
import { useAuth } from './AuthContext';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { getAttendancePercentage } from '../lib/attendance';
import {
  HEARTBEAT_INTERVAL_MS,
  INACTIVITY_TIMEOUT_MS,
  ONLINE_SESSIONS_STORAGE_KEY,
  SESSION_UPDATED_EVENT,
  closeActiveStudentSession,
  getStoredActiveSession,
  setStoredActiveSession
} from '../lib/onlineSessions';

interface DataContextType {
  courses: Course[];
  groups: Group[];
  enrollments: { group_id: string; student_id: string }[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  news: NewsItem[];
  pendingNewsNotifications: NewsItem[];
  resources: ResourceItem[];
  quizzes: Quiz[];
  submissions: QuizSubmission[];
  studentTokens: Record<string, number>;
  onlineSessions: StudentOnlineSession[];
  allUsers: UserProfile[];
  dataError: string | null;
  attendanceLoading: boolean;
  refreshOnlineSessions: () => Promise<void>;

  // Attendance actions
  markAttendance: (groupId: string, studentId: string, date: string, status: AttendanceStatus) => Promise<void>;
  updateAttendanceRecord: (recordId: string, status: AttendanceStatus, note: string) => Promise<void>;
  getStudentAttendanceStats: (studentId: string, groupId?: string) => {
    total: number;
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };

  // Payment actions
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, dueDate?: string) => Promise<void>;
  createPayment: (payment: Omit<PaymentRecord, 'id' | 'created_at'>) => Promise<void>;

  // News actions
  addNews: (item: Omit<NewsItem, 'id' | 'created_at'>) => Promise<void>;
  editNews: (id: string, updates: Partial<NewsItem>) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;
  dismissNewsNotification: (id: string) => void;

  // Resource actions
  addResource: (item: Omit<ResourceItem, 'id' | 'created_at'>) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;

  // Quiz actions
  addQuiz: (quiz: Omit<Quiz, 'id' | 'created_at'>) => Promise<void>;
  deleteQuiz: (id: string) => Promise<void>;
  submitQuiz: (quizId: string, answers: Record<string, string>) => Promise<{
    score: number;
    tokensEarned: number;
    passed: boolean;
    correctAnswers: Record<string, string>;
  }>;

  // Group & Enrollment actions
  enrollStudentInGroup: (groupId: string, studentId: string) => Promise<void>;
  unenrollStudentFromGroup: (groupId: string, studentId: string) => Promise<void>;
  createGroup: (group: Omit<Group, 'id' | 'created_at' | 'student_count'>) => Promise<void>;
  updateGroup: (
    groupId: string,
    updates: Pick<Group, 'course_id' | 'teacher_id' | 'name' | 'schedule' | 'schedule_days' | 'schedule_start_time' | 'schedule_end_time'>
  ) => Promise<void>;
  deleteGroup: (groupId: string) => Promise<void>;
  assignTeacherToGroup: (groupId: string, teacherId: string) => Promise<void>;
  assignAssistantToGroup: (groupId: string, assistantId: string, enabled: boolean) => Promise<void>;

  // Leaderboard & Tokens
  getLeaderboard: (groupId?: string) => LeaderboardEntry[];
  getStudentTokenBalance: (studentId: string) => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Local storage keys for hybrid persistence
const STORAGE_KEYS = {
  groups: 'umeed_local_groups',
  enrollments: 'umeed_local_enrollments',
  attendance: 'umeed_local_attendance',
  payments: 'umeed_local_payments',
  news: 'umeed_local_news',
  resources: 'umeed_local_resources',
  quizzes: 'umeed_local_quizzes',
  submissions: 'umeed_local_submissions',
  tokens: 'umeed_local_tokens'
};

const getStoredItem = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return fallback;
};

const setStoredItem = <T,>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, accountUsers } = useAuth();

  const [courses, setCourses] = useState<Course[]>(COURSES);
  const [groups, setGroups] = useState<Group[]>(() => getStoredItem(STORAGE_KEYS.groups, INITIAL_GROUPS));
  const [enrollments, setEnrollments] = useState<{ group_id: string; student_id: string }[]>(() =>
    getStoredItem(STORAGE_KEYS.enrollments, [
      { group_id: 'group-eng-a', student_id: 'student-bobur' },
      { group_id: 'group-eng-a', student_id: 'student-zilola' },
      { group_id: 'group-eng-a', student_id: 'student-timur' },
      { group_id: 'group-eng-a', student_id: 'student-madina' },
      { group_id: 'group-eng-a', student_id: 'student-farrukh' },
      { group_id: 'group-eng-b', student_id: 'student-bobur' },
      { group_id: 'group-eng-b', student_id: 'student-zilola' },
      { group_id: 'group-sat-1', student_id: 'student-timur' },
      { group_id: 'group-math-1', student_id: 'student-farrukh' }
    ])
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    getStoredItem(STORAGE_KEYS.attendance, INITIAL_ATTENDANCE)
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    getStoredItem(STORAGE_KEYS.payments, INITIAL_PAYMENTS)
  );
  const [news, setNews] = useState<NewsItem[]>(() =>
    getStoredItem(STORAGE_KEYS.news, INITIAL_NEWS)
  );
  const [pendingNewsNotifications, setPendingNewsNotifications] = useState<NewsItem[]>([]);
  const queuedNewsNotificationIds = useRef(new Set<string>());
  const [resources, setResources] = useState<ResourceItem[]>(() =>
    getStoredItem(STORAGE_KEYS.resources, INITIAL_RESOURCES)
  );
  const [quizzes, setQuizzes] = useState<Quiz[]>(() =>
    getStoredItem(STORAGE_KEYS.quizzes, INITIAL_QUIZZES)
  );
  const [submissions, setSubmissions] = useState<QuizSubmission[]>(() =>
    getStoredItem(STORAGE_KEYS.submissions, INITIAL_SUBMISSIONS)
  );
  const [studentTokens, setStudentTokens] = useState<Record<string, number>>(() =>
    getStoredItem(STORAGE_KEYS.tokens, INITIAL_TOKENS)
  );
  const [onlineSessions, setOnlineSessions] = useState<StudentOnlineSession[]>(() =>
    getStoredItem(ONLINE_SESSIONS_STORAGE_KEY, INITIAL_ONLINE_SESSIONS)
  );
  const [dataError, setDataError] = useState<string | null>(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Sync to local storage
  useEffect(() => { setStoredItem(STORAGE_KEYS.groups, groups); }, [groups]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.enrollments, enrollments); }, [enrollments]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.attendance, attendance); }, [attendance]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.payments, payments); }, [payments]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.news, news); }, [news]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.resources, resources); }, [resources]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.quizzes, quizzes); }, [quizzes]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.submissions, submissions); }, [submissions]);
  useEffect(() => { setStoredItem(STORAGE_KEYS.tokens, studentTokens); }, [studentTokens]);
  useEffect(() => { setStoredItem(ONLINE_SESSIONS_STORAGE_KEY, onlineSessions); }, [onlineSessions]);

  // Load school data from Supabase if available and populated
  useEffect(() => {
    if (!currentUser) return;

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) {
      return;
    }

    let active = true;
    const loadSchoolData = async () => {
      try {
        const [
          courseResult, groupResult, enrollmentResult, attendanceResult, paymentResult,
          newsResult, resourceResult, quizResult, submissionResult, tokenResult
        ] = await Promise.all([
          supabase.from('courses').select('*').order('name'),
          supabase.from('groups').select('*').order('name'),
          supabase.from('group_students').select('group_id,student_id'),
          supabase.from('attendance').select('*').order('date', { ascending: false }),
          supabase.from('payments').select('*').order('created_at', { ascending: false }),
          supabase.from('news').select('*').order('created_at', { ascending: false }),
          supabase.from('resources').select('*').order('created_at', { ascending: false }),
          supabase.from('quizzes').select('*').order('created_at', { ascending: false }),
          supabase.from('quiz_submissions').select('*').order('submitted_at', { ascending: false }),
          supabase.from('student_tokens').select('*')
        ]);

        if (!active) return;

        // If Supabase has populated groups, use live Supabase data!
        if (groupResult.data && groupResult.data.length > 0) {
          const liveCourses = (courseResult.data || []) as Course[];
          const courseMap = new Map(liveCourses.map(course => [course.id, course]));
          const userMap = new Map(accountUsers.map(user => [user.id, user]));

          if (liveCourses.length) setCourses(liveCourses);
          setGroups(((groupResult.data || []) as Array<Group & { teacher_id: string | null }>).map(group => ({
            ...group,
            teacher_id: group.teacher_id || '',
            course_name: courseMap.get(group.course_id)?.name,
            teacher_name: userMap.get(group.teacher_id || '')?.full_name,
            assistant_ids: group.assistant_ids || []
          })));
          if (enrollmentResult.data && enrollmentResult.data.length > 0) {
            setEnrollments(enrollmentResult.data as { group_id: string; student_id: string }[]);
          }
          if (attendanceResult.data && attendanceResult.data.length > 0) {
            setAttendance(((attendanceResult.data || []) as AttendanceRecord[]).map(record => ({
              ...record,
              student_name: userMap.get(record.student_id)?.full_name || 'Student',
              marked_by_name: userMap.get(record.marked_by || '')?.full_name,
              updated_by_name: userMap.get(record.updated_by || '')?.full_name
            })));
          }
          if (paymentResult.data && paymentResult.data.length > 0) {
            setPayments(((paymentResult.data || []) as PaymentRecord[]).map(payment => ({
              ...payment,
              student_name: userMap.get(payment.student_id)?.full_name,
              student_email: userMap.get(payment.student_id)?.email
            })));
          }
          if (newsResult.data && newsResult.data.length > 0) {
            setNews(((newsResult.data || []) as NewsItem[]).map(item => ({
              ...item,
              author_name: userMap.get(item.published_by || '')?.full_name || 'Administration',
              is_pinned: item.is_pinned || false
            })));
          }
          if (resourceResult.data && resourceResult.data.length > 0) {
            setResources(resourceResult.data as ResourceItem[]);
          }
          if (quizResult.data && quizResult.data.length > 0) {
            setQuizzes(((quizResult.data || []) as Quiz[]).map(quiz => ({
              ...quiz,
              group_name: ((groupResult.data || []) as Group[]).find(group => group.id === quiz.group_id)?.name
            })));
          }
          if (submissionResult.data && submissionResult.data.length > 0) {
            setSubmissions(((submissionResult.data || []) as QuizSubmission[]).map(submission => ({
              ...submission,
              answers: submission.answers || {},
              student_name: userMap.get(submission.student_id)?.full_name || 'Student'
            })));
          }
          if (tokenResult.data && tokenResult.data.length > 0) {
            setStudentTokens(Object.fromEntries(
              ((tokenResult.data || []) as Array<{ student_id: string; total_tokens: number }>)
                .map(row => [row.student_id, row.total_tokens])
            ));
          }
        }
      } catch (err) {
        console.warn('Could not sync with Supabase, using local state:', err);
      }
    };

    void loadSchoolData();
    return () => { active = false; };
  }, [currentUser, accountUsers]);

  useEffect(() => {
    if (!currentUser) {
      setPendingNewsNotifications([]);
      queuedNewsNotificationIds.current.clear();
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) return;

    let active = true;
    const userId = currentUser.id;
    queuedNewsNotificationIds.current.clear();
    setPendingNewsNotifications([]);

    const queueNotification = async (item: NewsItem) => {
      const expiresAt = item.expires_at ? Date.parse(item.expires_at) : Number.POSITIVE_INFINITY;
      if (
        !active ||
        item.published_by === userId ||
        !item.notification_duration_seconds ||
        item.notification_duration_seconds < 5 ||
        expiresAt <= Date.now() ||
        queuedNewsNotificationIds.current.has(item.id)
      ) return;

      queuedNewsNotificationIds.current.add(item.id);
      const { data, error } = await supabase
        .from('news_notification_receipts')
        .upsert(
          { user_id: userId, news_id: item.id },
          { onConflict: 'user_id,news_id', ignoreDuplicates: true }
        )
        .select('news_id');
      if (error) {
        queuedNewsNotificationIds.current.delete(item.id);
        throw new Error(`Could not save news notification: ${error.message}`);
      }
      if (active && data?.length) {
        setPendingNewsNotifications(items => items.some(entry => entry.id === item.id)
          ? items
          : [...items, item]);
      }
    };

    const loadPendingNotifications = async () => {
      const now = new Date().toISOString();
      const { data: announcements, error: announcementsError } = await supabase
        .from('news')
        .select('*')
        .not('notification_duration_seconds', 'is', null)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('created_at', { ascending: true });
      if (announcementsError) throw new Error(`Could not load news notifications: ${announcementsError.message}`);
      if (!announcements?.length) return;

      const items = announcements as NewsItem[];
      const { data: receipts, error: receiptsError } = await supabase
        .from('news_notification_receipts')
        .select('news_id')
        .eq('user_id', userId)
        .in('news_id', items.map(item => item.id));
      if (receiptsError) throw new Error(`Could not load notification history: ${receiptsError.message}`);

      const receivedIds = new Set((receipts || []).map(receipt => receipt.news_id));
      for (const item of items) {
        if (!receivedIds.has(item.id)) {
          await queueNotification({
            ...item,
            author_name: accountUsers.find(user => user.id === item.published_by)?.full_name || 'Administration'
          });
        }
      }
    };

    const reportNotificationError = (error: unknown) => {
      console.error('Could not deliver a news notification:', error);
      if (active) {
        setDataError(error instanceof Error ? error.message : 'Could not deliver a news notification.');
      }
    };

    const channel = supabase
      .channel(`news-notifications-${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'news'
      }, payload => {
        const inserted = payload.new as NewsItem;
        const item = {
          ...inserted,
          author_name: accountUsers.find(user => user.id === inserted.published_by)?.full_name || 'Administration',
          is_pinned: inserted.is_pinned || false
        };
        setNews(current => current.some(entry => entry.id === item.id)
          ? current
          : [item, ...current]);
        void queueNotification(item).catch(reportNotificationError);
      })
      .subscribe();

    void loadPendingNotifications().catch(reportNotificationError);

    return () => {
      active = false;
      queuedNewsNotificationIds.current.clear();
      void supabase.removeChannel(channel);
    };
  }, [currentUser?.id]);


  // Refresh student online sessions from Supabase (with automatic stale session cleanup)
  const refreshOnlineSessions = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.rpc('close_stale_student_sessions', { inactivity_seconds: 120 });
      } catch {
        // RPC may not exist yet in unmigrated DBs; continue
      }
      try {
        const { data, error } = await supabase
          .from('student_online_sessions')
          .select('*')
          .order('started_at', { ascending: false })
          .limit(300);

        if (!error && Array.isArray(data) && data.length > 0) {
          setOnlineSessions(data as StudentOnlineSession[]);
          return;
        }
      } catch {
        // Fallback to local persisted sessions
      }
    }

    // Also close any stale local demo sessions (> 2 mins inactive), except if owned by current active tab
    const activeTabSession = getStoredActiveSession();
    const nowMs = Date.now();
    setOnlineSessions(prev => {
      let changed = false;
      const next = prev.map(session => {
        if (!session.is_online || session.ended_at) return session;
        if (activeTabSession?.id === session.id) return session;
        // Keep seeded live demo session fresh while testing unless expired beyond timeout
        const lastMs = Date.parse(session.last_active_at);
        if (!Number.isNaN(lastMs) && nowMs - lastMs > INACTIVITY_TIMEOUT_MS) {
          changed = true;
          const startMs = Date.parse(session.started_at);
          return {
            ...session,
            is_online: false,
            ended_at: session.last_active_at,
            duration_seconds: !Number.isNaN(startMs)
              ? Math.max(0, Math.floor((lastMs - startMs) / 1000))
              : session.duration_seconds
          };
        }
        return session;
      });
      return changed ? next : prev;
    });
  }, []);

  // Listen to cross-tab / logout local session updates
  useEffect(() => {
    const handleSessionsUpdated = () => {
      setOnlineSessions(getStoredItem(ONLINE_SESSIONS_STORAGE_KEY, INITIAL_ONLINE_SESSIONS));
    };
    window.addEventListener(SESSION_UPDATED_EVENT, handleSessionsUpdated);
    window.addEventListener('storage', handleSessionsUpdated);
    return () => {
      window.removeEventListener(SESSION_UPDATED_EVENT, handleSessionsUpdated);
      window.removeEventListener('storage', handleSessionsUpdated);
    };
  }, []);

  // Refresh sessions periodically for Manager, Teacher, and Teacher Assistant
  useEffect(() => {
    if (!currentUser || currentUser.role === 'student') return;
    void refreshOnlineSessions();
    const interval = window.setInterval(() => {
      void refreshOnlineSessions();
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [currentUser, refreshOnlineSessions]);

  // Student Online Presence & Heartbeat Tracker
  const lastInteractionRef = useRef<number>(Date.now());
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') return;

    const studentId = currentUser.id;
    let isMounted = true;
    let isStarting = false;
    lastInteractionRef.current = Date.now();

    const startNewSession = async () => {
      if (!isMounted || isStarting || document.visibilityState === 'hidden') return;
      if (getStoredActiveSession()?.studentId === studentId) return;

      isStarting = true;
      const nowIso = new Date().toISOString();
      const localId = `sess-${studentId}-${Date.now()}`;
      let createdSession: StudentOnlineSession = {
        id: localId,
        student_id: studentId,
        started_at: nowIso,
        last_active_at: nowIso,
        ended_at: null,
        duration_seconds: 0,
        is_online: true
      };
      let isSupabasePersisted = false;
      let accessToken: string | undefined;

      const supabase = getSupabaseClient();
      if (supabase && isSupabaseConfigured()) {
        try {
          const { data: authData } = await supabase.auth.getSession();
          accessToken = authData.session?.access_token;
          if (authData.session?.user?.id === studentId) {
            const { data, error } = await supabase
              .from('student_online_sessions')
              .insert({
                student_id: studentId,
                started_at: nowIso,
                last_active_at: nowIso,
                duration_seconds: 0,
                is_online: true
              })
              .select('*')
              .single();

            if (!error && data) {
              createdSession = data as StudentOnlineSession;
              isSupabasePersisted = true;
            }
          }
        } catch {
          // fallback to local session
        }
      }

      if (!isMounted) {
        isStarting = false;
        return;
      }

      setStoredActiveSession({
        id: createdSession.id,
        studentId,
        startedAt: createdSession.started_at,
        isSupabasePersisted,
        accessToken
      });

      setOnlineSessions(prev => {
        // Close any older dangling active sessions for this student locally
        const cleaned = prev.map(s => {
          if (s.student_id === studentId && s.is_online && !s.ended_at) {
            const startMs = Date.parse(s.started_at);
            const lastMs = Date.parse(s.last_active_at);
            return {
              ...s,
              is_online: false,
              ended_at: s.last_active_at,
              duration_seconds: !Number.isNaN(startMs) && !Number.isNaN(lastMs)
                ? Math.max(0, Math.floor((lastMs - startMs) / 1000))
                : s.duration_seconds
            };
          }
          return s;
        });
        return [createdSession, ...cleaned];
      });

      isStarting = false;
    };

    const sendHeartbeat = async () => {
      const active = getStoredActiveSession();
      if (!active || active.studentId !== studentId) return;

      const nowMs = Date.now();
      if (nowMs - lastInteractionRef.current > INACTIVITY_TIMEOUT_MS) {
        await closeActiveStudentSession(studentId, {
          endedAtIso: new Date(lastInteractionRef.current).toISOString()
        });
        return;
      }

      const nowIso = new Date(nowMs).toISOString();
      const startMs = Date.parse(active.startedAt);
      const durationSeconds = !Number.isNaN(startMs)
        ? Math.max(0, Math.floor((nowMs - startMs) / 1000))
        : 0;

      setOnlineSessions(prev =>
        prev.map(s =>
          s.id === active.id
            ? { ...s, last_active_at: nowIso, duration_seconds: durationSeconds, is_online: true }
            : s
        )
      );

      if (active.isSupabasePersisted) {
        const supabase = getSupabaseClient();
        if (supabase && isSupabaseConfigured()) {
          try {
            const { data: authData } = await supabase.auth.getSession();
            if (authData.session?.access_token && authData.session.access_token !== active.accessToken) {
              setStoredActiveSession({ ...active, accessToken: authData.session.access_token });
            }
            await supabase
              .from('student_online_sessions')
              .update({
                last_active_at: nowIso,
                duration_seconds: durationSeconds,
                is_online: true
              })
              .eq('id', active.id);
          } catch {
            // ignore transient network error
          }
        }
      }
    };

    const markUserInteraction = () => {
      lastInteractionRef.current = Date.now();
      if (!getStoredActiveSession() && document.visibilityState === 'visible') {
        void startNewSession();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void closeActiveStudentSession(studentId, { keepalive: true });
      } else {
        lastInteractionRef.current = Date.now();
        void startNewSession();
      }
    };

    const handleUnload = () => {
      void closeActiveStudentSession(studentId, { keepalive: true });
    };

    void startNewSession();

    const interactionEvents = ['mousemove', 'keydown', 'pointerdown', 'scroll', 'touchstart'] as const;
    interactionEvents.forEach(eventName =>
      window.addEventListener(eventName, markUserInteraction, { passive: true })
    );
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);

    const heartbeatTimer = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    const inactivityTimer = window.setInterval(() => {
      const active = getStoredActiveSession();
      if (active && Date.now() - lastInteractionRef.current > INACTIVITY_TIMEOUT_MS) {
        void closeActiveStudentSession(studentId, {
          endedAtIso: new Date(lastInteractionRef.current).toISOString()
        });
      }
    }, 15_000);

    return () => {
      isMounted = false;
      interactionEvents.forEach(eventName =>
        window.removeEventListener(eventName, markUserInteraction)
      );
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      window.clearInterval(heartbeatTimer);
      window.clearInterval(inactivityTimer);
      void closeActiveStudentSession(studentId, { keepalive: true });
    };
  }, [currentUser?.id, currentUser?.role]);

  // Attendance Logic
  const markAttendance = async (groupId: string, studentId: string, date: string, status: AttendanceStatus) => {
    const student = accountUsers.find(u => u.id === studentId);
    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      group_id: groupId,
      student_id: studentId,
      student_name: student?.full_name || 'Student',
      date,
      status,
      created_at: new Date().toISOString()
    };

    setAttendance(prev => [
      newRecord,
      ...prev.filter(item => !(item.group_id === groupId && item.student_id === studentId && item.date === date))
    ]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('attendance').upsert({
          group_id: groupId,
          student_id: studentId,
          date,
          status,
          marked_by: currentUser?.id
        }, { onConflict: 'group_id,student_id,date' });
      } catch {
        // local update is already persisted
      }
    }
  };

  const updateAttendanceRecord = async (recordId: string, status: AttendanceStatus, note: string) => {
    setAttendance(prev => prev.map(item => item.id === recordId ? { ...item, status, note } : item));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.rpc('manager_update_attendance', {
          p_attendance_id: recordId,
          p_status: status,
          p_note: note.trim() || null
        });
      } catch {
        // local update is already persisted
      }
    }
  };

  const getStudentAttendanceStats = (studentId: string, groupId?: string) => {
    const records = attendance.filter(
      a => a.student_id === studentId && (!groupId || a.group_id === groupId)
    );

    const countedRecords = records.filter(record => record.status !== 'excused');
    const total = countedRecords.length;
    if (total === 0) {
      return { total: 0, present: 0, absent: 0, late: 0, percentage: 100 };
    }

    const present = countedRecords.filter(a => a.status === 'present').length;
    const late = countedRecords.filter(a => a.status === 'late').length;
    const absent = countedRecords.filter(a => a.status === 'absent').length;
    const percentage = getAttendancePercentage(countedRecords, 100);

    return { total, present, absent, late, percentage };
  };

  // Payment Logic
  const updatePaymentStatus = async (paymentId: string, status: PaymentStatus, dueDate?: string) => {
    setPayments(prev => prev.map(p => p.id === paymentId ? {
      ...p,
      status,
      due_date: dueDate || p.due_date,
      paid_at: status === 'paid' ? new Date().toISOString() : null
    } : p));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('payments').update({
          status,
          ...(dueDate ? { due_date: dueDate } : {}),
          paid_at: status === 'paid' ? new Date().toISOString() : null
        }).eq('id', paymentId);
      } catch {
        // local update persisted
      }
    }
  };

  const createPayment = async (item: Omit<PaymentRecord, 'id' | 'created_at'>) => {
    const user = accountUsers.find(entry => entry.id === item.student_id);
    const newPayment: PaymentRecord = {
      ...item,
      id: `pay-${Date.now()}`,
      student_name: user?.full_name,
      student_email: user?.email,
      created_at: new Date().toISOString()
    };

    setPayments(prev => [newPayment, ...prev]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('payments').insert({
          student_id: item.student_id,
          month: item.month,
          amount: item.amount,
          status: item.status,
          due_date: item.due_date,
          paid_at: item.paid_at || null
        });
      } catch {
        // local update persisted
      }
    }
  };

  // News Logic
  const addNews = async (item: Omit<NewsItem, 'id' | 'created_at'>) => {
    const newItem: NewsItem = {
      ...item,
      id: `news-${Date.now()}`,
      author_name: item.author_name || currentUser?.full_name || 'Admin',
      published_by: item.published_by || currentUser?.id,
      created_at: new Date().toISOString()
    };

    setNews(prev => [newItem, ...prev]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('news').insert({
          title: item.title,
          content: item.content,
          image_url: item.image_url || null,
          expires_at: item.expires_at || null,
          notification_duration_seconds: item.notification_duration_seconds ?? null,
          published_by: item.published_by || currentUser?.id || null,
          is_pinned: item.is_pinned || false
        });
      } catch {
        // local update persisted
      }
    }
  };

  const editNews = async (id: string, updates: Partial<NewsItem>) => {
    setNews(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('news').update(updates).eq('id', id);
      } catch {
        // local update persisted
      }
    }
  };

  const deleteNews = async (id: string) => {
    setNews(prev => prev.filter(item => item.id !== id));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('news').delete().eq('id', id);
      } catch {
        // local update persisted
      }
    }
  };

  // Resource Logic
  const addResource = async (item: Omit<ResourceItem, 'id' | 'created_at'>) => {
    const newResource: ResourceItem = {
      ...item,
      id: `res-${Date.now()}`,
      created_at: new Date().toISOString()
    };

    setResources(prev => [newResource, ...prev]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('resources').insert({
          group_id: item.group_id,
          title: item.title,
          type: item.type,
          file_or_url: item.file_or_url,
          description: item.description || null
        });
      } catch {
        // local update persisted
      }
    }
  };

  const deleteResource = async (id: string) => {
    setResources(prev => prev.filter(resource => resource.id !== id));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('resources').delete().eq('id', id);
      } catch {
        // local update persisted
      }
    }
  };

  // Quiz Engine Logic
  const addQuiz = async (item: Omit<Quiz, 'id' | 'created_at'>) => {
    const group = groups.find(g => g.id === item.group_id);
    const newQuiz: Quiz = {
      ...item,
      id: `quiz-${Date.now()}`,
      group_name: group?.name || 'English Group',
      created_at: new Date().toISOString()
    };

    setQuizzes(prev => [newQuiz, ...prev]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.rpc('create_quiz_with_answers', {
          p_group_id: item.group_id,
          p_title: item.title,
          p_deadline: item.deadline,
          p_token_reward: item.token_reward,
          p_passing_score: item.passing_score,
          p_questions: item.questions
        });
      } catch {
        // local update persisted
      }
    }
  };

  const deleteQuiz = async (id: string) => {
    setQuizzes(prev => prev.filter(quiz => quiz.id !== id));
    setSubmissions(prev => prev.filter(sub => sub.quiz_id !== id));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('quizzes').delete().eq('id', id);
      } catch {
        // local update persisted
      }
    }
  };

  const submitQuiz = async (quizId: string, answers: Record<string, string>) => {
    const quiz = quizzes.find(q => q.id === quizId);
    if (!quiz) throw new Error('Quiz not found.');

    const questions = quiz.questions;
    let earnedPoints = 0;
    let totalPoints = 0;
    const correctAnswersMap: Record<string, string> = {};

    questions.forEach(q => {
      const qPoints = q.points || 1;
      totalPoints += qPoints;
      correctAnswersMap[q.id] = q.correct_answer || '';

      const userAns = (answers[q.id] || '').trim().toLowerCase();
      const rightAns = (q.correct_answer || '').trim().toLowerCase();
      if (userAns === rightAns) {
        earnedPoints += qPoints;
      }
    });

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;
    const passed = score >= (quiz.passing_score || 70);
    const tokensEarned = passed ? quiz.token_reward : 0;

    const newSub: QuizSubmission = {
      id: `sub-${Date.now()}`,
      quiz_id: quizId,
      student_id: currentUser?.id || 'student-1',
      student_name: currentUser?.full_name || 'Student',
      score,
      tokens_earned: tokensEarned,
      answers,
      submitted_at: new Date().toISOString()
    };

    setSubmissions(prev => [newSub, ...prev]);

    if (tokensEarned > 0 && currentUser?.id) {
      setStudentTokens(prev => ({
        ...prev,
        [currentUser.id]: (prev[currentUser.id] || 0) + tokensEarned
      }));
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.functions.invoke('submit-quiz', {
          body: { quiz_id: quizId, answers }
        });
      } catch {
        // local scoring already completed
      }
    }

    return {
      score,
      tokensEarned,
      passed,
      correctAnswers: correctAnswersMap
    };
  };

  // Group & Enrollment Logic
  const enrollStudentInGroup = async (groupId: string, studentId: string) => {
    setEnrollments(prev => prev.some(r => r.group_id === groupId && r.student_id === studentId)
      ? prev
      : [...prev, { group_id: groupId, student_id: studentId }]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('group_students').upsert(
          { group_id: groupId, student_id: studentId },
          { onConflict: 'group_id,student_id', ignoreDuplicates: true }
        );
      } catch {
        // local update persisted
      }
    }
  };

  const unenrollStudentFromGroup = async (groupId: string, studentId: string) => {
    setEnrollments(prev => prev.filter(r => !(r.group_id === groupId && r.student_id === studentId)));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('group_students').delete()
          .eq('group_id', groupId).eq('student_id', studentId);
      } catch {
        // local update persisted
      }
    }
  };

  const createGroup = async (groupData: Omit<Group, 'id' | 'created_at' | 'student_count'>) => {
    const course = courses.find(c => c.id === groupData.course_id);
    const teacher = accountUsers.find(u => u.id === groupData.teacher_id);
    const newGroup: Group = {
      ...groupData,
      id: `group-${Date.now()}`,
      course_name: course?.name,
      teacher_name: teacher?.full_name,
      student_count: 0,
      created_at: new Date().toISOString()
    };

    setGroups(prev => [...prev, newGroup]);

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('groups').insert({
          course_id: groupData.course_id,
          teacher_id: groupData.teacher_id || null,
          assistant_ids: groupData.assistant_ids || [],
          name: groupData.name,
          schedule: groupData.schedule,
          schedule_days: groupData.schedule_days,
          schedule_start_time: groupData.schedule_start_time,
          schedule_end_time: groupData.schedule_end_time
        });
      } catch {
        // local update persisted
      }
    }
  };

  const updateGroup = async (
    groupId: string,
    updates: Pick<Group, 'course_id' | 'teacher_id' | 'name' | 'schedule' | 'schedule_days' | 'schedule_start_time' | 'schedule_end_time'>
  ) => {
    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Connect the production database first.');
    }
    const { data, error } = await supabase.from('groups').update({
      course_id: updates.course_id,
      teacher_id: updates.teacher_id || null,
      name: updates.name,
      schedule: updates.schedule,
      schedule_days: updates.schedule_days,
      schedule_start_time: updates.schedule_start_time,
      schedule_end_time: updates.schedule_end_time
    }).eq('id', groupId).select('*').single();
    if (error) throw new Error(`Could not update group: ${error.message}`);
    if (!data) throw new Error('Could not update group: no record returned.');

    const course = courses.find(item => item.id === updates.course_id);
    const teacher = accountUsers.find(user => user.id === updates.teacher_id);
    setGroups(prev => prev.map(group => group.id === groupId
      ? {
          ...group,
          ...data,
          course_name: course?.name,
          teacher_id: updates.teacher_id || '',
          teacher_name: teacher?.full_name,
          assistant_ids: data.assistant_ids || group.assistant_ids || []
        }
      : group));
  };

  const deleteGroup = async (groupId: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Connect the production database first.');
    }
    const quizIds = new Set(quizzes.filter(quiz => quiz.group_id === groupId).map(quiz => quiz.id));
    const { data, error } = await supabase.from('groups')
      .delete().eq('id', groupId).select('id').single();
    if (error) throw new Error(`Could not delete group: ${error.message}`);
    if (!data) throw new Error('Could not delete group: no record was removed.');

    setGroups(prev => prev.filter(group => group.id !== groupId));
    setEnrollments(prev => prev.filter(enrollment => enrollment.group_id !== groupId));
    setAttendance(prev => prev.filter(record => record.group_id !== groupId));
    setResources(prev => prev.filter(resource => resource.group_id !== groupId));
    setQuizzes(prev => prev.filter(quiz => quiz.group_id !== groupId));
    setSubmissions(prev => prev.filter(submission => !quizIds.has(submission.quiz_id)));
  };
  const assignTeacherToGroup = async (groupId: string, teacherId: string) => {
    const teacher = accountUsers.find(u => u.id === teacherId);
    setGroups(prev => prev.map(g => g.id === groupId
      ? { ...g, teacher_id: teacherId, teacher_name: teacher?.full_name }
      : g));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('groups').update({ teacher_id: teacherId || null }).eq('id', groupId);
      } catch {
        // local update persisted
      }
    }
  };

  const assignAssistantToGroup = async (groupId: string, assistantId: string, enabled: boolean) => {
    setGroups(prev => prev.map(item => {
      if (item.id !== groupId) return item;
      const current = item.assistant_ids || [];
      const next = enabled
        ? [...new Set([...current, assistantId])]
        : current.filter(id => id !== assistantId);
      return { ...item, assistant_ids: next };
    }));

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data: group } = await supabase.from('groups')
          .select('assistant_ids').eq('id', groupId).single();
        const current = (group?.assistant_ids || []) as string[];
        const next = enabled
          ? [...new Set([...current, assistantId])]
          : current.filter(id => id !== assistantId);
        await supabase.from('groups').update({ assistant_ids: next }).eq('id', groupId);
      } catch {
        // local update persisted
      }
    }
  };

  // Leaderboard & Tokens
  const getLeaderboard = (groupId?: string): LeaderboardEntry[] => {
    let targetStudents: UserProfile[] = [];

    if (groupId) {
      const studentIds = enrollments.filter(e => e.group_id === groupId).map(e => e.student_id);
      targetStudents = accountUsers.filter(u => u.role === 'student' && studentIds.includes(u.id));
    } else {
      const englishGroupIds = groups
        .filter(g => g.course_name === 'English' || g.course_id === 'course-1')
        .map(g => g.id);
      const studentIds = enrollments
        .filter(e => englishGroupIds.includes(e.group_id))
        .map(e => e.student_id);
      targetStudents = accountUsers.filter(u => u.role === 'student' && (studentIds.includes(u.id) || (studentTokens[u.id] || 0) > 0));
    }

    const entries: LeaderboardEntry[] = targetStudents.map(student => {
      const userSubs = submissions.filter(s => s.student_id === student.id);
      const userGroupEnrollment = enrollments.find(e => e.student_id === student.id);
      const userGroup = groups.find(g => g.id === userGroupEnrollment?.group_id);

      return {
        rank: 0,
        student_id: student.id,
        student_name: student.full_name,
        avatar_url: student.avatar_url,
        group_name: userGroup?.name || 'English Dept',
        total_tokens: studentTokens[student.id] || 0,
        quizzes_completed: userSubs.length
      };
    });

    entries.sort((a, b) => b.total_tokens - a.total_tokens);

    return entries.map((entry, idx) => ({
      ...entry,
      rank: idx + 1
    }));
  };

  const getStudentTokenBalance = (studentId: string): number => {
    return studentTokens[studentId] || 0;
  };

  const dismissNewsNotification = useCallback((id: string) => {
    setPendingNewsNotifications(items => items.filter(item => item.id !== id));
  }, []);

  return (
    <>
      {dataError && (
        <div role="alert" className="fixed bottom-4 right-4 z-[100] max-w-lg rounded-xl border border-rose-500/30 bg-slate-950/95 p-4 text-xs text-rose-200 shadow-2xl">
          {dataError}
          <button type="button" onClick={() => setDataError(null)} className="ml-3 font-bold text-rose-300 underline">
            Dismiss
          </button>
        </div>
      )}
      <DataContext.Provider
        value={{
          courses,
          groups,
          enrollments,
          attendance,
          payments,
          news,
          pendingNewsNotifications,
          resources,
          quizzes,
          submissions,
          studentTokens,
          onlineSessions,
          dataError,
          attendanceLoading,
          allUsers: accountUsers,
          refreshOnlineSessions,
          markAttendance,
          updateAttendanceRecord,
          getStudentAttendanceStats,
          updatePaymentStatus,
          createPayment,
          addNews,
          editNews,
          deleteNews,
          dismissNewsNotification,
          addResource,
          deleteResource,
          addQuiz,
          deleteQuiz,
          submitQuiz,
          enrollStudentInGroup,
          unenrollStudentFromGroup,
          createGroup,
          updateGroup,
          deleteGroup,
          assignTeacherToGroup,
          assignAssistantToGroup,
          getLeaderboard,
          getStudentTokenBalance
        }}
      >
        {children}
      </DataContext.Provider>
    </>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
