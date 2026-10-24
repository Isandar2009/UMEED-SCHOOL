import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { INITIAL_USERS } from '../lib/mockData';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  currentUser: UserProfile | null;
  role: UserRole | null;
  isLoading: boolean;
  isDemoMode: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  signup: (fullName: string, email: string, pass: string, selectedRole: 'student' | 'teacher') => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchDemoUser: (userId: string) => void;
  availableDemoUsers: UserProfile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER_KEY = 'umeed_current_demo_user_id';
const LOCAL_USERS_KEY = 'umeed_registered_users';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(!isSupabaseConfigured());

  // Load custom registered demo users if any
  const getStoredUsers = (): UserProfile[] => {
    try {
      const stored = localStorage.getItem(LOCAL_USERS_KEY);
      if (stored) {
        const extra = JSON.parse(stored);
        return [...INITIAL_USERS, ...extra];
      }
    } catch (e) {
      // ignore
    }
    return INITIAL_USERS;
  };

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      const supabase = getSupabaseClient();

      if (supabase && isSupabaseConfigured()) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            // Fetch profile
            const { data: profile, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile && !error) {
              setCurrentUser(profile as UserProfile);
              setIsDemoMode(false);
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn('Supabase auth session check failed, falling back to demo mode:', err);
        }
      }

      // Fallback: Local Demo Mode
      setIsDemoMode(true);
      const allUsers = getStoredUsers();
      const savedUserId = localStorage.getItem(DEMO_USER_KEY);
      const foundUser = allUsers.find(u => u.id === savedUserId) || allUsers.find(u => u.id === 'student-bobur') || allUsers[0];
      
      setCurrentUser(foundUser || null);
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, _pass: string): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);
    const supabase = getSupabaseClient();

    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: _pass
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          const { data: profile, error: profError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profError || !profile) {
            setIsLoading(false);
            return { success: false, error: 'User profile not found in database' };
          }

          setCurrentUser(profile as UserProfile);
          setIsDemoMode(false);
          setIsLoading(false);
          return { success: true, role: profile.role };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err.message || 'Login failed' };
      }
    }

    // Demo Mode Sign In
    const allUsers = getStoredUsers();
    const cleanEmail = email.trim().toLowerCase();
    const matched = allUsers.find(u => u.email.toLowerCase() === cleanEmail);

    if (matched) {
      setCurrentUser(matched);
      localStorage.setItem(DEMO_USER_KEY, matched.id);
      setIsLoading(false);
      return { success: true, role: matched.role };
    }

    setIsLoading(false);
    return {
      success: false,
      error: `User with email "${email}" was not found in Demo Mode. Try: admin@umeed.uz, teacher.english@umeed.uz, or bobur@student.umeed.uz`
    };
  };

  const signup = async (
    fullName: string,
    email: string,
    password: string,
    selectedRole: 'student' | 'teacher'
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const supabase = getSupabaseClient();

    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: selectedRole
            }
          }
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          // Trigger creates profile, we can fetch it or set user directly
          const newProf: UserProfile = {
            id: data.user.id,
            email,
            full_name: fullName,
            role: selectedRole,
            created_at: new Date().toISOString()
          };
          setCurrentUser(newProf);
          setIsDemoMode(false);
          setIsLoading(false);
          return { success: true };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err.message || 'Registration failed' };
      }
    }

    // Demo Mode Registration
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      email: email.trim().toLowerCase(),
      full_name: fullName.trim(),
      role: selectedRole,
      avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`,
      created_at: new Date().toISOString()
    };

    try {
      const stored = localStorage.getItem(LOCAL_USERS_KEY);
      const existing: UserProfile[] = stored ? JSON.parse(stored) : [];
      existing.push(newUser);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existing));
      setCurrentUser(newUser);
      localStorage.setItem(DEMO_USER_KEY, newUser.id);
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    localStorage.removeItem(DEMO_USER_KEY);
  };

  const switchDemoUser = (userId: string) => {
    const allUsers = getStoredUsers();
    const user = allUsers.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem(DEMO_USER_KEY, user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || null,
        isLoading,
        isDemoMode,
        login,
        signup,
        logout,
        switchDemoUser,
        availableDemoUsers: getStoredUsers()
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
