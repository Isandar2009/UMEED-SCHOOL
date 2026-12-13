import { Course, Group, UserProfile, PaymentRecord, AttendanceRecord, NewsItem, ResourceItem, Quiz, StudentTokens, QuizSubmission, StudentOnlineSession } from '../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    name: 'English',
    description: 'Comprehensive English mastery: Grammar, Vocabulary, IELTS/CEFR prep, quizzes and token rewards',
    icon: 'Award'
  },
  {
    id: 'course-2',
    name: 'SAT',
    description: 'High-level SAT preparation covering Math, Reading, and Writing with mock analysis',
    icon: 'GraduationCap'
  },
  {
    id: 'course-3',
    name: 'Mathematics',
    description: 'Rigorous mathematics from fundamentals to advanced problem solving and logic',
    icon: 'Calculator'
  },
  {
    id: 'course-4',
    name: 'Computer Literacy',
    description: 'Essential digital skills, programming basics, web development, and productivity tools',
    icon: 'Laptop'
  }
];

export const INITIAL_USERS: UserProfile[] = [
  // Admin
  {
    id: 'admin-1',
    email: 'admin@umeed.uz',
    full_name: 'Dr. Rustam Khamidov',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-01-10T08:00:00Z'
  },
  // Teachers
  {
    id: 'teacher-english',
    email: 'teacher.english@umeed.uz',
    full_name: 'Mr. Jasur Rahimov (English)',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-01-12T09:30:00Z'
  },
  {
    id: 'teacher-sat-math',
    email: 'teacher.math@umeed.uz',
    full_name: 'Ms. Malika Karimova (SAT & Math)',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-01-14T10:15:00Z'
  },
  {
    id: 'teacher-computer',
    email: 'teacher.tech@umeed.uz',
    full_name: 'Mr. Sardor Umarov (IT)',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-01-15T11:00:00Z'
  },
  // Teacher Assistant
  {
    id: 'assistant-english',
    email: 'assistant.english@umeed.uz',
    full_name: 'Ms. Dilnoza Azimova (Assistant)',
    role: 'teacher_assistant',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-01-16T09:00:00Z'
  },
  // Students
  {
    id: 'student-bobur',
    email: 'bobur@student.umeed.uz',
    full_name: 'Bobur Mirzo (You)',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-02-01T10:00:00Z'
  },
  {
    id: 'student-zilola',
    email: 'zilola@student.umeed.uz',
    full_name: 'Zilola Alimova',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-02-02T11:00:00Z'
  },
  {
    id: 'student-timur',
    email: 'timur@student.umeed.uz',
    full_name: 'Timur Bekmurodov',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-02-03T12:00:00Z'
  },
  {
    id: 'student-madina',
    email: 'madina@student.umeed.uz',
    full_name: 'Madina Usmanova',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-02-04T13:00:00Z'
  },
  {
    id: 'student-farrukh',
    email: 'farrukh@student.umeed.uz',
    full_name: 'Farrukh Shokirov',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-02-05T14:00:00Z'
  }
];

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'group-eng-a',
    course_id: 'course-1',
    course_name: 'English',
    teacher_id: 'teacher-english',
    teacher_name: 'Mr. Jasur Rahimov (English)',
    assistant_ids: ['assistant-english'],
    name: 'English — IELTS Band 7.5+ Group A',
    schedule: 'Mon, Wed, Fri • 16:00 - 18:00',
    student_count: 5
  },
  {
    id: 'group-eng-b',
    course_id: 'course-1',
    course_name: 'English',
    teacher_id: 'teacher-english',
    teacher_name: 'Mr. Jasur Rahimov (English)',
    name: 'English — General CEFR B2 Group B',
    schedule: 'Tue, Thu, Sat • 10:00 - 12:00',
    student_count: 3
  },
  {
    id: 'group-sat-1',
    course_id: 'course-2',
    course_name: 'SAT',
    teacher_id: 'teacher-sat-math',
    teacher_name: 'Ms. Malika Karimova (SAT & Math)',
    name: 'SAT — Math & Verbal High Score Group',
    schedule: 'Tue, Thu, Sat • 14:00 - 16:30',
    student_count: 4
  },
  {
    id: 'group-math-1',
    course_id: 'course-3',
    course_name: 'Mathematics',
    teacher_id: 'teacher-sat-math',
    teacher_name: 'Ms. Malika Karimova (SAT & Math)',
    name: 'Mathematics — Olympiad & Higher Algebra',
    schedule: 'Mon, Wed, Fri • 14:00 - 15:45',
    student_count: 4
  },
  {
    id: 'group-comp-1',
    course_id: 'course-4',
    course_name: 'Computer Literacy',
    teacher_id: 'teacher-computer',
    teacher_name: 'Mr. Sardor Umarov (IT)',
    name: 'Computer Literacy — Web Dev & Office Suite',
    schedule: 'Tue, Thu • 16:30 - 18:30',
    student_count: 3
  }
];

// Student enrollment mapping: group_id <-> student_id
export const INITIAL_ENROLLMENTS: { group_id: string; student_id: string }[] = [
  // Bobur is enrolled in English Group A, SAT High Score, and Mathematics
  { group_id: 'group-eng-a', student_id: 'student-bobur' },
  { group_id: 'group-sat-1', student_id: 'student-bobur' },
  { group_id: 'group-math-1', student_id: 'student-bobur' },

  // Zilola is enrolled in English Group A and SAT
  { group_id: 'group-eng-a', student_id: 'student-zilola' },
  { group_id: 'group-sat-1', student_id: 'student-zilola' },

  // Timur is in English Group A and Math
  { group_id: 'group-eng-a', student_id: 'student-timur' },
  { group_id: 'group-math-1', student_id: 'student-timur' },

  // Madina is in English Group A and Comp
  { group_id: 'group-eng-a', student_id: 'student-madina' },
  { group_id: 'group-comp-1', student_id: 'student-madina' },

  // Farrukh is in English Group A and Math
  { group_id: 'group-eng-a', student_id: 'student-farrukh' },
  { group_id: 'group-math-1', student_id: 'student-farrukh' },

  // English Group B students
  { group_id: 'group-eng-b', student_id: 'student-madina' },
  { group_id: 'group-eng-b', student_id: 'student-farrukh' }
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    student_id: 'student-bobur',
    student_name: 'Bobur Mirzo (You)',
    student_email: 'bobur@student.umeed.uz',
    month: 'October 2026',
    amount: 550000,
    status: 'paid',
    due_date: '2026-10-10',
    paid_at: '2026-10-05T14:20:00Z',
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'pay-2',
    student_id: 'student-zilola',
    student_name: 'Zilola Alimova',
    student_email: 'zilola@student.umeed.uz',
    month: 'October 2026',
    amount: 550000,
    status: 'pending',
    due_date: '2026-10-28',
    paid_at: null,
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'pay-3',
    student_id: 'student-farrukh',
    student_name: 'Farrukh Shokirov',
    student_email: 'farrukh@student.umeed.uz',
    month: 'October 2026',
    amount: 450000,
    status: 'overdue',
    due_date: '2026-10-15',
    paid_at: null,
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'pay-4',
    student_id: 'student-timur',
    student_name: 'Timur Bekmurodov',
    student_email: 'timur@student.umeed.uz',
    month: 'October 2026',
    amount: 500000,
    status: 'paid',
    due_date: '2026-10-10',
    paid_at: '2026-10-08T11:45:00Z',
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'pay-5',
    student_id: 'student-madina',
    student_name: 'Madina Usmanova',
    student_email: 'madina@student.umeed.uz',
    month: 'October 2026',
    amount: 500000,
    status: 'paid',
    due_date: '2026-10-10',
    paid_at: '2026-10-07T09:15:00Z',
    created_at: '2026-10-01T08:00:00Z'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Bobur's recent attendance
  { id: 'att-1', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-23', status: 'present' },
  { id: 'att-2', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-21', status: 'present' },
  { id: 'att-3', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-19', status: 'late' },
  { id: 'att-4', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-16', status: 'present' },
  { id: 'att-5', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-14', status: 'absent' },
  { id: 'att-6', group_id: 'group-eng-a', student_id: 'student-bobur', date: '2026-10-12', status: 'present' },

  // Classmates in English Group A for recent date 2026-10-23
  { id: 'att-7', group_id: 'group-eng-a', student_id: 'student-zilola', date: '2026-10-23', status: 'present' },
  { id: 'att-8', group_id: 'group-eng-a', student_id: 'student-timur', date: '2026-10-23', status: 'present' },
  { id: 'att-9', group_id: 'group-eng-a', student_id: 'student-madina', date: '2026-10-23', status: 'late' },
  { id: 'att-10', group_id: 'group-eng-a', student_id: 'student-farrukh', date: '2026-10-23', status: 'absent' },

  // Bobur in SAT
  { id: 'att-11', group_id: 'group-sat-1', student_id: 'student-bobur', date: '2026-10-22', status: 'present' },
  { id: 'att-12', group_id: 'group-sat-1', student_id: 'student-bobur', date: '2026-10-20', status: 'present' },

  // Bobur in Math
  { id: 'att-13', group_id: 'group-math-1', student_id: 'student-bobur', date: '2026-10-23', status: 'present' },
  { id: 'att-14', group_id: 'group-math-1', student_id: 'student-bobur', date: '2026-10-21', status: 'present' }
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: '🏆 Fall 2026 English Token Grand Championship Announced!',
    content: 'Top 3 students with the highest accumulated English tokens by the end of November will receive full 100% tuition scholarships for the winter term, official Cambridge mock exam vouchers, and exclusive UMEED merchandise. Keep participating in weekly quizzes to skyrocket your rank!',
    image_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&auto=format&fit=crop&q=80',
    published_by: 'admin-1',
    author_name: 'Dr. Rustam Khamidov (Admin)',
    created_at: '2026-10-20T10:00:00Z',
    is_pinned: true
  },
  {
    id: 'news-2',
    title: '📚 Digital Library Updated with 2026 SAT Official Practice Tests',
    content: 'We have uploaded 8 newly released official Digital SAT tests with complete step-by-step video solutions in the SAT student repository. Log into your student cabinet, navigate to SAT > Digital Library, and download your materials.',
    image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80',
    published_by: 'admin-1',
    author_name: 'Academic Affairs Desk',
    created_at: '2026-10-18T14:30:00Z',
    is_pinned: false
  },
  {
    id: 'news-3',
    title: '⚠️ Monthly Tuition Reminders for November Term',
    content: 'Kindly note that student payment deadlines for November tuition are due by November 10th. Please verify your payment status in your student cabinet payment banner to prevent any disruption in lesson attendance.',
    image_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
    published_by: 'admin-1',
    author_name: 'Administration & Finance',
    created_at: '2026-10-15T09:00:00Z',
    is_pinned: false
  }
];

export const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 'res-eng-1',
    group_id: 'group-eng-a',
    title: '📘 Cambridge Advanced Vocabulary in Use (C1-C2 PDF)',
    type: 'pdf',
    file_or_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    description: 'Essential collocations, idioms, and advanced vocabulary structures for IELTS 7.5+',
    created_at: '2026-10-10T11:00:00Z'
  },
  {
    id: 'res-eng-2',
    group_id: 'group-eng-a',
    title: '🎥 Masterclass: IELTS Speaking Part 2 & Complex Sentences',
    type: 'video',
    file_or_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    description: '45-minute video tutorial by Mr. Jasur on speaking coherence, lexical resource, and grammatical range.',
    created_at: '2026-10-14T15:30:00Z'
  },
  {
    id: 'res-sat-1',
    group_id: 'group-sat-1',
    title: '📘 Digital SAT Math Workbook: Desmos Calculator Hacks',
    type: 'pdf',
    file_or_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    description: 'Speed-solving formulas and graphing calculator tricks to save up to 10 minutes on Section 2.',
    created_at: '2026-10-12T16:00:00Z'
  },
  {
    id: 'res-sat-2',
    group_id: 'group-sat-1',
    title: '🎥 Deep-Dive: Hardest SAT Reading Vocabulary in Context',
    type: 'video',
    file_or_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    description: 'Video analysis of nuance, tone, and eliminative test strategies.',
    created_at: '2026-10-16T12:00:00Z'
  },
  {
    id: 'res-math-1',
    group_id: 'group-math-1',
    title: '📘 Higher Algebra & Trigonometric Identities Practice Set',
    type: 'pdf',
    file_or_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    description: '50 curated olympiad-level problems with full worked solutions.',
    created_at: '2026-10-11T09:00:00Z'
  }
];

export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: 'quiz-1',
    group_id: 'group-eng-a',
    group_name: 'English — IELTS Band 7.5+ Group A',
    title: '🎯 IELTS Academic Vocabulary & Phrasal Verbs Challenge',
    deadline: '2026-10-31T23:59:59Z', // Active deadline!
    token_reward: 75,
    passing_score: 80,
    questions: [
      {
        id: 'q1',
        question: 'Which of the following is the closest synonym for "ubiquitous"?',
        type: 'multiple_choice',
        options: ['Omnipresent', 'Obscure', 'Ephemeral', 'Peculiar'],
        correct_answer: 'Omnipresent',
        points: 20
      },
      {
        id: 'q2',
        question: 'Complete the sentence: "The government decided to _____ down on tax evasion."',
        type: 'multiple_choice',
        options: ['crack', 'knock', 'settle', 'break'],
        correct_answer: 'crack',
        points: 20
      },
      {
        id: 'q3',
        question: 'Identify the grammatically correct inversion sentence:',
        type: 'multiple_choice',
        options: [
          'Seldom have I seen such incredible dedication.',
          'Seldom I have seen such incredible dedication.',
          'Seldom I saw such incredible dedication.',
          'Seldom did I had seen such incredible dedication.'
        ],
        correct_answer: 'Seldom have I seen such incredible dedication.',
        points: 20
      },
      {
        id: 'q4',
        question: 'What is the noun form of the adjective "resilient"? (Type single word)',
        type: 'short_answer',
        correct_answer: 'resilience',
        points: 20
      },
      {
        id: 'q5',
        question: 'Which idiom best means "to face a difficult situation with courage"?',
        type: 'multiple_choice',
        options: ['Bite the bullet', 'Spill the beans', 'Bark up the wrong tree', 'Burn the midnight oil'],
        correct_answer: 'Bite the bullet',
        points: 20
      }
    ],
    created_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'quiz-2',
    group_id: 'group-eng-a',
    group_name: 'English — IELTS Band 7.5+ Group A',
    title: '⚡ English Collocations & Prepositional Combinations Sprint',
    deadline: '2026-11-05T20:00:00Z',
    token_reward: 50,
    passing_score: 75,
    questions: [
      {
        id: 'q2-1',
        question: 'He has an insatiable appetite _____ knowledge.',
        type: 'multiple_choice',
        options: ['for', 'to', 'with', 'about'],
        correct_answer: 'for',
        points: 25
      },
      {
        id: 'q2-2',
        question: 'The research sheds new _____ on human cognition.',
        type: 'multiple_choice',
        options: ['light', 'sun', 'fire', 'beam'],
        correct_answer: 'light',
        points: 25
      },
      {
        id: 'q2-3',
        question: 'Write the opposite antonym of "scarce" (starting with a):',
        type: 'short_answer',
        correct_answer: 'abundant',
        points: 25
      },
      {
        id: 'q2-4',
        question: 'She took exception _____ his sarcastic remarks.',
        type: 'multiple_choice',
        options: ['to', 'with', 'at', 'against'],
        correct_answer: 'to',
        points: 25
      }
    ],
    created_at: '2026-10-24T08:00:00Z'
  },
  {
    id: 'quiz-expired-1',
    group_id: 'group-eng-a',
    group_name: 'English — IELTS Band 7.5+ Group A',
    title: '⏳ [EXPIRED] C1 Sentence Transformation Mini-Test',
    deadline: '2026-10-15T23:59:59Z', // In the past!
    token_reward: 30,
    passing_score: 70,
    questions: [
      {
        id: 'qe-1',
        question: 'Past tense of "forecast":',
        type: 'short_answer',
        correct_answer: 'forecast',
        points: 100
      }
    ],
    created_at: '2026-10-10T08:00:00Z'
  }
];

export const INITIAL_SUBMISSIONS: QuizSubmission[] = [
  {
    id: 'sub-1',
    quiz_id: 'quiz-expired-1',
    student_id: 'student-zilola',
    student_name: 'Zilola Alimova',
    score: 100,
    tokens_earned: 30,
    answers: { 'qe-1': 'forecast' },
    submitted_at: '2026-10-14T19:00:00Z'
  },
  {
    id: 'sub-2',
    quiz_id: 'quiz-expired-1',
    student_id: 'student-bobur',
    student_name: 'Bobur Mirzo',
    score: 100,
    tokens_earned: 30,
    answers: { 'qe-1': 'forecast' },
    submitted_at: '2026-10-14T20:30:00Z'
  }
];

export const INITIAL_TOKENS: Record<string, number> = {
  'student-zilola': 380,
  'student-bobur': 310,
  'student-timur': 240,
  'student-madina': 195,
  'student-farrukh': 110
};

const minutesAgoIso = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toISOString();

const daysAgoSession = (daysAgo: number, startHour: number, startMinute: number, durationMinutes: number, id: string, studentId: string): StudentOnlineSession => {
  const start = new Date();
  start.setDate(start.getDate() - daysAgo);
  start.setHours(startHour, startMinute, 0, 0);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return {
    id,
    student_id: studentId,
    started_at: start.toISOString(),
    last_active_at: end.toISOString(),
    ended_at: end.toISOString(),
    duration_seconds: durationMinutes * 60,
    is_online: false
  };
};

export const INITIAL_ONLINE_SESSIONS: StudentOnlineSession[] = [
  // Active demo session for Zilola (started 22 mins ago, heartbeat 15s ago)
  {
    id: 'sess-zilola-live',
    student_id: 'student-zilola',
    started_at: minutesAgoIso(22),
    last_active_at: new Date(Date.now() - 15_000).toISOString(),
    ended_at: null,
    duration_seconds: 22 * 60,
    is_online: true
  },
  // Earlier today & past week sessions
  daysAgoSession(0, 9, 15, 47, 'sess-bobur-today-1', 'student-bobur'),
  daysAgoSession(0, 14, 10, 34, 'sess-bobur-today-2', 'student-bobur'),
  daysAgoSession(1, 18, 5, 62, 'sess-bobur-yest-1', 'student-bobur'),
  daysAgoSession(3, 16, 30, 55, 'sess-bobur-3d-1', 'student-bobur'),

  daysAgoSession(0, 11, 0, 52, 'sess-zilola-today-1', 'student-zilola'),
  daysAgoSession(1, 15, 20, 74, 'sess-zilola-yest-1', 'student-zilola'),
  daysAgoSession(2, 19, 10, 41, 'sess-zilola-2d-1', 'student-zilola'),

  daysAgoSession(0, 12, 40, 29, 'sess-timur-today-1', 'student-timur'),
  daysAgoSession(2, 17, 0, 68, 'sess-timur-2d-1', 'student-timur'),
  daysAgoSession(4, 20, 15, 38, 'sess-timur-4d-1', 'student-timur'),

  daysAgoSession(1, 10, 30, 44, 'sess-madina-yest-1', 'student-madina'),
  daysAgoSession(3, 13, 15, 51, 'sess-madina-3d-1', 'student-madina'),

  daysAgoSession(2, 21, 0, 25, 'sess-farrukh-2d-1', 'student-farrukh'),
  daysAgoSession(5, 16, 45, 39, 'sess-farrukh-5d-1', 'student-farrukh')
];
