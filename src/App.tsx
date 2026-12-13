import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Auth Components
import { Login } from './components/auth/Login';
import { Signup } from './components/auth/Signup';
import { AcceptInvite } from './components/auth/AcceptInvite';
import { ResetPassword } from './components/auth/ResetPassword';
import { AccountSettings } from './components/common/AccountSettings';
import { StudentOnlineActivity } from './components/common/StudentOnlineActivity';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Admin Components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverview } from './components/admin/AdminOverview';
import { AccountManagement } from './components/admin/AccountManagement';
import { GroupManagement } from './components/admin/GroupManagement';
import { PaymentTracker } from './components/admin/PaymentTracker';
import { NewsManager } from './components/admin/NewsManager';
import { ManagerAttendance } from './components/admin/ManagerAttendance';

// Teacher Components
import { TeacherLayout } from './components/teacher/TeacherLayout';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { AttendanceTracker } from './components/teacher/AttendanceTracker';
import { QuizEngine } from './components/teacher/QuizEngine';
import { ResourceManager } from './components/teacher/ResourceManager';

// Student Components
import { StudentLayout } from './components/student/StudentLayout';
import { StudentDashboard } from './components/student/StudentDashboard';
import { QuizCenter } from './components/student/QuizCenter';
import { LeaderboardView } from './components/student/LeaderboardView';
import { DigitalLibrary } from './components/student/DigitalLibrary';
import { AttendanceLog } from './components/student/AttendanceLog';
import { NewsFeed } from './components/student/NewsFeed';

const RootRedirect: React.FC = () => {
  const { currentUser, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'teacher' || role === 'teacher_assistant') return <Navigate to="/teacher/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <DataProvider>
            <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/accept-invite" element={<AcceptInvite />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminOverview />} />
                <Route path="settings" element={<AccountSettings />} />
                <Route path="users" element={<AccountManagement />} />
                <Route path="groups" element={<GroupManagement />} />
                <Route path="attendance" element={<ManagerAttendance />} />
                <Route path="online-activity" element={<StudentOnlineActivity />} />
                <Route path="payments" element={<PaymentTracker />} />
                <Route path="news" element={<NewsManager />} />
              </Route>
            </Route>

            {/* Teacher Routes */}
            <Route element={<ProtectedRoute allowedRoles={['teacher', 'teacher_assistant']} />}>
              <Route path="/teacher" element={<TeacherLayout />}>
                <Route index element={<Navigate to="/teacher/dashboard" replace />} />
                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="settings" element={<AccountSettings />} />
                <Route path="attendance" element={<AttendanceTracker />} />
                <Route path="online-activity" element={<StudentOnlineActivity />} />
                <Route path="quizzes" element={<QuizEngine />} />
                <Route path="resources" element={<ResourceManager />} />
              </Route>
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student" element={<StudentLayout />}>
                <Route index element={<Navigate to="/student/dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="settings" element={<AccountSettings />} />
                <Route path="quizzes" element={<QuizCenter />} />
                <Route path="rankings" element={<LeaderboardView />} />
                <Route path="resources" element={<DigitalLibrary />} />
                <Route path="attendance" element={<AttendanceLog />} />
                <Route path="news" element={<NewsFeed />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </LanguageProvider>
  </BrowserRouter>
  );
}

export default App;
