import React, { createContext, useContext, useState, useEffect } from 'react';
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
  UserProfile
} from '../types';
import {
  INITIAL_COURSES,
  INITIAL_GROUPS,
  INITIAL_ENROLLMENTS,
  INITIAL_PAYMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_NEWS,
  INITIAL_RESOURCES,
  INITIAL_QUIZZES,
  INITIAL_SUBMISSIONS,
  INITIAL_TOKENS,
  INITIAL_USERS
} from '../lib/mockData';
import { useAuth } from './AuthContext';

interface DataContextType {
  courses: Course[];
  groups: Group[];
  enrollments: { group_id: string; student_id: string }[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  news: NewsItem[];
  resources: ResourceItem[];
  quizzes: Quiz[];
  submissions: QuizSubmission[];
  studentTokens: Record<string, number>;
  allUsers: UserProfile[];

  // Attendance actions
  markAttendance: (groupId: string, studentId: string, date: string, status: AttendanceStatus) => void;
  getStudentAttendanceStats: (studentId: string, groupId?: string) => {
    total: number;
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };

  // Payment actions
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, dueDate?: string) => void;
  createPayment: (payment: Omit<PaymentRecord, 'id' | 'created_at'>) => void;

  // News actions
  addNews: (item: Omit<NewsItem, 'id' | 'created_at'>) => void;
  editNews: (id: string, updates: Partial<NewsItem>) => void;
  deleteNews: (id: string) => void;

  // Resource actions
  addResource: (item: Omit<ResourceItem, 'id' | 'created_at'>) => void;
  deleteResource: (id: string) => void;

  // Quiz actions
  addQuiz: (quiz: Omit<Quiz, 'id' | 'created_at'>) => void;
  deleteQuiz: (id: string) => void;
  submitQuiz: (quizId: string, studentId: string, answers: Record<string, string>) => {
    score: number;
    tokensEarned: number;
    passed: boolean;
  };

  // Group & Enrollment actions
  enrollStudentInGroup: (groupId: string, studentId: string) => void;
  unenrollStudentFromGroup: (groupId: string, studentId: string) => void;
  createGroup: (group: Omit<Group, 'id' | 'created_at' | 'student_count'>) => void;
  assignTeacherToGroup: (groupId: string, teacherId: string) => void;

  // Leaderboard & Tokens
  getLeaderboard: (groupId?: string) => LeaderboardEntry[];
  getStudentTokenBalance: (studentId: string) => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Local storage keys
const KEY_GROUPS = 'umeed_data_groups';
const KEY_ENROLLMENTS = 'umeed_data_enrollments';
const KEY_ATTENDANCE = 'umeed_data_attendance';
const KEY_PAYMENTS = 'umeed_data_payments';
const KEY_NEWS = 'umeed_data_news';
const KEY_RESOURCES = 'umeed_data_resources';
const KEY_QUIZZES = 'umeed_data_quizzes';
const KEY_SUBMISSIONS = 'umeed_data_submissions';
const KEY_TOKENS = 'umeed_data_tokens';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { availableDemoUsers } = useAuth();

  const [courses] = useState<Course[]>(INITIAL_COURSES);
  
  const [groups, setGroups] = useState<Group[]>(() => {
    const s = localStorage.getItem(KEY_GROUPS);
    return s ? JSON.parse(s) : INITIAL_GROUPS;
  });

  const [enrollments, setEnrollments] = useState<{ group_id: string; student_id: string }[]>(() => {
    const s = localStorage.getItem(KEY_ENROLLMENTS);
    return s ? JSON.parse(s) : INITIAL_ENROLLMENTS;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const s = localStorage.getItem(KEY_ATTENDANCE);
    return s ? JSON.parse(s) : INITIAL_ATTENDANCE;
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const s = localStorage.getItem(KEY_PAYMENTS);
    return s ? JSON.parse(s) : INITIAL_PAYMENTS;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    const s = localStorage.getItem(KEY_NEWS);
    return s ? JSON.parse(s) : INITIAL_NEWS;
  });

  const [resources, setResources] = useState<ResourceItem[]>(() => {
    const s = localStorage.getItem(KEY_RESOURCES);
    return s ? JSON.parse(s) : INITIAL_RESOURCES;
  });

  const [quizzes, setQuizzes] = useState<Quiz[]>(() => {
    const s = localStorage.getItem(KEY_QUIZZES);
    return s ? JSON.parse(s) : INITIAL_QUIZZES;
  });

  const [submissions, setSubmissions] = useState<QuizSubmission[]>(() => {
    const s = localStorage.getItem(KEY_SUBMISSIONS);
    return s ? JSON.parse(s) : INITIAL_SUBMISSIONS;
  });

  const [studentTokens, setStudentTokens] = useState<Record<string, number>>(() => {
    const s = localStorage.getItem(KEY_TOKENS);
    return s ? JSON.parse(s) : INITIAL_TOKENS;
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(KEY_GROUPS, JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem(KEY_ENROLLMENTS, JSON.stringify(enrollments));
  }, [enrollments]);

  useEffect(() => {
    localStorage.setItem(KEY_ATTENDANCE, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(KEY_PAYMENTS, JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem(KEY_NEWS, JSON.stringify(news));
  }, [news]);

  useEffect(() => {
    localStorage.setItem(KEY_RESOURCES, JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem(KEY_QUIZZES, JSON.stringify(quizzes));
  }, [quizzes]);

  useEffect(() => {
    localStorage.setItem(KEY_SUBMISSIONS, JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem(KEY_TOKENS, JSON.stringify(studentTokens));
  }, [studentTokens]);

  // Attendance Logic
  const markAttendance = (groupId: string, studentId: string, date: string, status: AttendanceStatus) => {
    const user = availableDemoUsers.find(u => u.id === studentId);
    setAttendance(prev => {
      const existingIdx = prev.findIndex(
        a => a.group_id === groupId && a.student_id === studentId && a.date === date
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          status
        };
        return updated;
      } else {
        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          group_id: groupId,
          student_id: studentId,
          student_name: user?.full_name || 'Student',
          date,
          status,
          created_at: new Date().toISOString()
        };
        return [newRecord, ...prev];
      }
    });
  };

  const getStudentAttendanceStats = (studentId: string, groupId?: string) => {
    const records = attendance.filter(
      a => a.student_id === studentId && (!groupId || a.group_id === groupId)
    );

    const total = records.length;
    if (total === 0) {
      return { total: 0, present: 0, absent: 0, late: 0, percentage: 100 };
    }

    const present = records.filter(a => a.status === 'present').length;
    const late = records.filter(a => a.status === 'late').length;
    const absent = records.filter(a => a.status === 'absent').length;

    // Standard attendance percentage: Present = 1, Late = 0.5
    const effectivePresent = present + late * 0.5;
    const percentage = Math.round((effectivePresent / total) * 100);

    return { total, present, absent, late, percentage };
  };

  // Payment Logic
  const updatePaymentStatus = (paymentId: string, status: PaymentStatus, dueDate?: string) => {
    setPayments(prev =>
      prev.map(p => {
        if (p.id === paymentId) {
          return {
            ...p,
            status,
            due_date: dueDate || p.due_date,
            paid_at: status === 'paid' ? new Date().toISOString() : null
          };
        }
        return p;
      })
    );
  };

  const createPayment = (item: Omit<PaymentRecord, 'id' | 'created_at'>) => {
    const user = availableDemoUsers.find(u => u.id === item.student_id);
    const newRecord: PaymentRecord = {
      ...item,
      id: `pay-${Date.now()}`,
      student_name: user?.full_name || item.student_name,
      student_email: user?.email || item.student_email,
      created_at: new Date().toISOString()
    };
    setPayments(prev => [newRecord, ...prev]);
  };

  // News Logic
  const addNews = (item: Omit<NewsItem, 'id' | 'created_at'>) => {
    const newArticle: NewsItem = {
      ...item,
      id: `news-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setNews(prev => [newArticle, ...prev]);
  };

  const editNews = (id: string, updates: Partial<NewsItem>) => {
    setNews(prev => prev.map(n => (n.id === id ? { ...n, ...updates } : n)));
  };

  const deleteNews = (id: string) => {
    setNews(prev => prev.filter(n => n.id !== id));
  };

  // Resource Logic
  const addResource = (item: Omit<ResourceItem, 'id' | 'created_at'>) => {
    const newRes: ResourceItem = {
      ...item,
      id: `res-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setResources(prev => [newRes, ...prev]);
  };

  const deleteResource = (id: string) => {
    setResources(prev => prev.filter(r => r.id !== id));
  };

  // Quiz Engine Logic (Automated grading & token crediting)
  const addQuiz = (item: Omit<Quiz, 'id' | 'created_at'>) => {
    const group = groups.find(g => g.id === item.group_id);
    const newQuiz: Quiz = {
      ...item,
      id: `quiz-${Date.now()}`,
      group_name: group?.name || 'English Group',
      created_at: new Date().toISOString()
    };
    setQuizzes(prev => [newQuiz, ...prev]);
  };

  const deleteQuiz = (id: string) => {
    setQuizzes(prev => prev.filter(q => q.id !== id));
  };

  const submitQuiz = (quizId: string, studentId: string, answers: Record<string, string>) => {
    const quiz = quizzes.find(q => q.id === quizId);
    if (!quiz) {
      return { score: 0, tokensEarned: 0, passed: false };
    }

    let correctCount = 0;
    const questions = quiz.questions;
    const totalQuestions = questions.length;

    questions.forEach(q => {
      const studentAns = (answers[q.id] || '').trim().toLowerCase();
      const correctAns = q.correct_answer.trim().toLowerCase();
      if (studentAns === correctAns) {
        correctCount += 1;
      }
    });

    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = score >= (quiz.passing_score || 70);

    // If passed, student receives full token_reward or proportional token bonus
    let tokensEarned = 0;
    if (passed) {
      tokensEarned = quiz.token_reward;
      // High score bonus (100% score gets +25% bonus)
      if (score === 100) {
        tokensEarned += Math.round(quiz.token_reward * 0.25);
      }
    } else {
      // Participation token reward (e.g. 5 tokens)
      tokensEarned = Math.round(quiz.token_reward * 0.1);
    }

    const studentUser = availableDemoUsers.find(u => u.id === studentId);

    // Save submission
    const newSub: QuizSubmission = {
      id: `sub-${Date.now()}`,
      quiz_id: quizId,
      student_id: studentId,
      student_name: studentUser?.full_name || 'Student',
      score,
      tokens_earned: tokensEarned,
      answers,
      submitted_at: new Date().toISOString()
    };

    setSubmissions(prev => {
      // filter any old submission for same student/quiz
      const filtered = prev.filter(s => !(s.quiz_id === quizId && s.student_id === studentId));
      return [newSub, ...filtered];
    });

    // Update tokens instantly
    setStudentTokens(prev => {
      const current = prev[studentId] || 0;
      return {
        ...prev,
        [studentId]: current + tokensEarned
      };
    });

    // Trigger Confetti Celebration if passed!
    if (passed) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }
    }

    return { score, tokensEarned, passed };
  };

  // Group & Enrollment Logic
  const enrollStudentInGroup = (groupId: string, studentId: string) => {
    setEnrollments(prev => {
      if (prev.some(e => e.group_id === groupId && e.student_id === studentId)) {
        return prev;
      }
      return [...prev, { group_id: groupId, student_id: studentId }];
    });
  };

  const unenrollStudentFromGroup = (groupId: string, studentId: string) => {
    setEnrollments(prev => prev.filter(e => !(e.group_id === groupId && e.student_id === studentId)));
  };

  const createGroup = (groupData: Omit<Group, 'id' | 'created_at' | 'student_count'>) => {
    const course = courses.find(c => c.id === groupData.course_id);
    const teacher = availableDemoUsers.find(u => u.id === groupData.teacher_id);

    const newGroup: Group = {
      ...groupData,
      id: `group-${Date.now()}`,
      course_name: course?.name,
      teacher_name: teacher?.full_name,
      created_at: new Date().toISOString(),
      student_count: 0
    };
    setGroups(prev => [...prev, newGroup]);
  };

  const assignTeacherToGroup = (groupId: string, teacherId: string) => {
    const teacher = availableDemoUsers.find(u => u.id === teacherId);
    setGroups(prev =>
      prev.map(g => {
        if (g.id === groupId) {
          return {
            ...g,
            teacher_id: teacherId,
            teacher_name: teacher?.full_name || g.teacher_name
          };
        }
        return g;
      })
    );
  };

  // Leaderboard & Tokens (Exclusive to English Course)
  const getLeaderboard = (groupId?: string): LeaderboardEntry[] => {
    // English group students
    let targetStudents: UserProfile[] = [];

    if (groupId) {
      const studentIds = enrollments.filter(e => e.group_id === groupId).map(e => e.student_id);
      targetStudents = availableDemoUsers.filter(u => u.role === 'student' && studentIds.includes(u.id));
    } else {
      // Center-wide: all students enrolled in at least one English group
      const englishGroupIds = groups
        .filter(g => g.course_name === 'English' || g.course_id === 'course-1')
        .map(g => g.id);
      const studentIds = enrollments
        .filter(e => englishGroupIds.includes(e.group_id))
        .map(e => e.student_id);
      targetStudents = availableDemoUsers.filter(u => u.role === 'student' && (studentIds.includes(u.id) || studentTokens[u.id] > 0));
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

    // Sort by total_tokens descending
    entries.sort((a, b) => b.total_tokens - a.total_tokens);

    // Assign rank numbers (1, 2, 3...)
    return entries.map((entry, idx) => ({
      ...entry,
      rank: idx + 1
    }));
  };

  const getStudentTokenBalance = (studentId: string): number => {
    return studentTokens[studentId] || 0;
  };

  return (
    <DataContext.Provider
      value={{
        courses,
        groups,
        enrollments,
        attendance,
        payments,
        news,
        resources,
        quizzes,
        submissions,
        studentTokens,
        allUsers: availableDemoUsers,
        markAttendance,
        getStudentAttendanceStats,
        updatePaymentStatus,
        createPayment,
        addNews,
        editNews,
        deleteNews,
        addResource,
        deleteResource,
        addQuiz,
        deleteQuiz,
        submitQuiz,
        enrollStudentInGroup,
        unenrollStudentFromGroup,
        createGroup,
        assignTeacherToGroup,
        getLeaderboard,
        getStudentTokenBalance
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
