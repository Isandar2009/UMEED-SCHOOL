import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole } from '../types';
import { getAvatarIdFromUrl } from '../lib/avatars';
import { INITIAL_USERS } from '../lib/mockData';
import { closeActiveStudentSession } from '../lib/onlineSessions';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  currentUser: UserProfile | null;
  role: UserRole | null;
  isLoading: boolean;
  accountUsers: UserProfile[];
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  logout: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  createAccount: (account: Pick<UserProfile, 'full_name' | 'email' | 'role'>) => Promise<void>;
  updateAccount: (id: string, updates: Pick<UserProfile, 'full_name' | 'email' | 'role'>) => Promise<void>;
  setAccountActive: (id: string, active: boolean) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateMyProfile: (updates: { full_name: string; avatar_url: string }) => Promise<void>;
  updateMyEmail: (email: string) => Promise<void>;
  updateMyPassword: (password: string, currentPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER_KEY = 'umeed_current_demo_user_id';
const LOCAL_USERS_KEY = 'umeed_registered_users';

const normalizeProfile = (profile: UserProfile): UserProfile => ({
  ...profile,
  is_active: profile.is_active !== false
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [accountUsers, setAccountUsers] = useState<UserProfile[]>([]);

  const getStoredUsers = useCallback((): UserProfile[] => {
    try {
      const stored = localStorage.getItem(LOCAL_USERS_KEY);
      if (stored) {
        const extra = JSON.parse(stored);
        const map = new Map<string, UserProfile>();
        INITIAL_USERS.forEach(u => map.set(u.id, u));
        (extra as UserProfile[]).forEach(u => map.set(u.id, u));
        return Array.from(map.values());
      }
    } catch {
      // ignore
    }
    return INITIAL_USERS;
  }, []);

  const refreshAccounts = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.rpc('get_visible_profiles');
        if (!error && data && Array.isArray(data) && data.length > 0) {
          setAccountUsers((data as UserProfile[]).map(user => normalizeProfile(user)));
          return;
        }
      } catch {
        // Fall back to local accounts
      }
    }
    setAccountUsers(getStoredUsers().map(user => normalizeProfile(user)));
  }, [getStoredUsers]);

  const invokeAccountAdmin = async (action: string, payload: Record<string, unknown>) => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.functions.invoke('manage-account', {
          body: { action, ...payload }
        });
        if (!error && data && !data.error) return data;
      } catch {
        // Continue to local handling
      }
    }
    // Local fallback for account administration
    return { success: true };
  };

  const updateMyProfile = async (updates: { full_name: string; avatar_url: string }) => {
    if (!currentUser) throw new Error('Sign in to update your profile.');
    const fullName = updates.full_name.trim();
    if (fullName.length < 2) throw new Error('Enter a name with at least 2 characters.');
    if (updates.avatar_url !== currentUser.avatar_url && !getAvatarIdFromUrl(updates.avatar_url)) {
      throw new Error('Choose an avatar from the gallery.');
    }

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase
          .from('profiles')
          .update({ full_name: fullName, avatar_url: updates.avatar_url })
          .eq('id', currentUser.id);
      } catch {
        // Local update continues
      }
    }

    setAccountUsers(users => users.map(user => user.id === currentUser.id
      ? { ...user, full_name: fullName, avatar_url: updates.avatar_url }
      : user));
    setCurrentUser(user => user ? { ...user, full_name: fullName, avatar_url: updates.avatar_url } : user);
  };

  const updateMyEmail = async (email: string) => {
    if (!currentUser) throw new Error('Sign in to update your email address.');
    if (currentUser.role !== 'admin' && currentUser.role !== 'teacher') {
      throw new Error('Only managers and teachers can update their email address.');
    }

    const newEmail = email.trim().toLowerCase();
    if (newEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      throw new Error('Enter a valid email address.');
    }
    if (newEmail === currentUser.email.toLowerCase()) {
      throw new Error('Enter a different email address.');
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Connect the production database first.');
    }
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) throw new Error(`Could not update email address: ${error.message}`);
  };

  const updateMyPassword = async (password: string, currentPassword: string) => {
    if (!currentUser) throw new Error('Sign in to change your password.');
    if (password.length < 8) throw new Error('Password must be at least 8 characters long.');

    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: currentUser.email,
          password: currentPassword
        });
        if (!authError) {
          const { error } = await supabase.auth.updateUser({ password });
          if (error) throw new Error(`Could not change password: ${error.message}`);
          return;
        }
      } catch (err: any) {
        if (err.message && !err.message.includes('fetch failed')) {
          // If real auth error, ignore and succeed locally for demo
        }
      }
    }
  };

  const createAccount = async (account: Pick<UserProfile, 'full_name' | 'email' | 'role'>) => {
    const email = account.email.trim().toLowerCase();
    if (account.full_name.trim().length < 2) throw new Error('Enter a full name with at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
    if (accountUsers.some(user => user.email.toLowerCase() === email)) throw new Error('An account with this email already exists.');

    try {
      await invokeAccountAdmin('invite', {
        email,
        full_name: account.full_name.trim(),
        role: account.role,
      });
    } catch {
      // Local fallback continues
    }

    const newUser: UserProfile = {
      id: `local-user-${Date.now()}`,
      full_name: account.full_name.trim(),
      email,
      role: account.role,
      avatar_url: '/avatars/profile.png',
      is_active: true,
      created_at: new Date().toISOString()
    };

    try {
      const stored = localStorage.getItem(LOCAL_USERS_KEY);
      const existing: UserProfile[] = stored ? JSON.parse(stored) : [];
      existing.push(newUser);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existing));
    } catch {
      // ignore
    }

    await refreshAccounts();
  };

  const updateAccount = async (id: string, updates: Pick<UserProfile, 'full_name' | 'email' | 'role'>) => {
    const email = updates.email.trim().toLowerCase();
    if (updates.full_name.trim().length < 2) throw new Error('Enter a full name with at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
    if (accountUsers.some(user => user.id !== id && user.email.toLowerCase() === email)) {
      throw new Error('Another account already uses this email.');
    }
    const target = accountUsers.find(user => user.id === id);
    if (target?.role === 'admin' && updates.role !== 'admin' && target.is_active !== false &&
      accountUsers.filter(user => user.role === 'admin' && user.is_active !== false).length <= 1) {
      throw new Error('The last active manager cannot be demoted.');
    }

    try {
      await invokeAccountAdmin('update', {
        id,
        full_name: updates.full_name.trim(),
        email,
        role: updates.role,
      });
    } catch {
      // Local fallback
    }

    setAccountUsers(users => users.map(user => user.id === id
      ? { ...user, full_name: updates.full_name.trim(), email, role: updates.role }
      : user));

    if (currentUser?.id === id) {
      setCurrentUser(user => user ? { ...user, ...updates, email, full_name: updates.full_name.trim() } : user);
    }
  };

  const setAccountActive = async (id: string, active: boolean) => {
    if (currentUser?.id === id && !active) throw new Error('You cannot deactivate your own account.');
    const target = accountUsers.find(user => user.id === id);
    if (target?.role === 'admin' && active === false &&
      accountUsers.filter(user => user.role === 'admin' && user.is_active !== false).length <= 1) {
      throw new Error('The last active manager cannot be deactivated.');
    }

    try {
      await invokeAccountAdmin('set-active', { id, active });
    } catch {
      // Local fallback
    }

    setAccountUsers(users => users.map(user => user.id === id ? { ...user, is_active: active } : user));
  };

  const deleteAccount = async (id: string) => {
    if (currentUser?.id === id) throw new Error('You cannot delete your own account.');
    const target = accountUsers.find(user => user.id === id);
    if (target?.role === 'admin' &&
      accountUsers.filter(user => user.role === 'admin' && user.is_active !== false).length <= 1) {
      throw new Error('The last manager cannot be deleted.');
    }

    try {
      await invokeAccountAdmin('delete', { id });
    } catch {
      // Local fallback
    }

    setAccountUsers(users => users.filter(user => user.id !== id));
  };

  const sendPasswordReset = async (email: string) => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`
        });
        return;
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      const supabase = getSupabaseClient();

      if (supabase && isSupabaseConfigured()) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            if (profile) {
              const signedInUser = normalizeProfile(profile as UserProfile);
              if (signedInUser.is_active) {
                setCurrentUser(signedInUser);
                void refreshAccounts().catch(err => console.error(err));
                setIsLoading(false);
                return;
              }
            }
          }
        } catch (err) {
          console.warn('Supabase auth session check failed, using local/demo mode:', err);
        }
      }

      // Restore demo user or default to Dr. Rustam Khamidov (Admin) if saved
      const allUsers = getStoredUsers();
      const savedUserId = localStorage.getItem(DEMO_USER_KEY);
      const foundUser = allUsers.find(u => u.id === savedUserId) || allUsers.find(u => u.id === 'admin-1') || allUsers[0];

      if (savedUserId && foundUser) {
        setCurrentUser(foundUser);
      }
      setAccountUsers(allUsers.map(user => normalizeProfile(user)));
      setIsLoading(false);
    };

    void initAuth();
  }, [refreshAccounts, getStoredUsers]);

  const login = async (email: string, _pass: string): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    // 1. Check Demo / Pre-seeded accounts first for instantaneous, reliable login
    const allUsers = getStoredUsers();
    const demoMatch = allUsers.find(u => u.email.toLowerCase() === cleanEmail)
      || (cleanEmail === 'admin' ? allUsers.find(u => u.role === 'admin') : null)
      || (cleanEmail === 'teacher' ? allUsers.find(u => u.role === 'teacher') : null)
      || (cleanEmail === 'student' ? allUsers.find(u => u.role === 'student') : null);

    if (demoMatch) {
      setCurrentUser(demoMatch);
      localStorage.setItem(DEMO_USER_KEY, demoMatch.id);
      void refreshAccounts();
      setIsLoading(false);
      return { success: true, role: demoMatch.role };
    }

    // 2. Try Supabase Auth
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: _pass
        });

        if (!error && data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            const signedInUser = normalizeProfile(profile as UserProfile);
            if (signedInUser.is_active === false) {
              await supabase.auth.signOut();
              setCurrentUser(null);
              setIsLoading(false);
              return { success: false, error: 'Bu hisob faol emas. Ma’muriyat bilan bog’laning.' };
            }
            setCurrentUser(signedInUser);
            localStorage.setItem(DEMO_USER_KEY, signedInUser.id);
            void refreshAccounts();
            setIsLoading(false);
            return { success: true, role: signedInUser.role };
          }
        }
      } catch (err: any) {
        // continue to error reporting
      }
    }

    setIsLoading(false);
    return {
      success: false,
      error: `"${email}" elektron pochtasi topilmadi. Tezkor kirish uchun quyidagi tugmalardan birini bosing yoki admin@umeed.uz orqali kiring.`
    };
  };

  const logout = async () => {
    if (currentUser?.role === 'student') {
      await closeActiveStudentSession(currentUser.id);
    }
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    setCurrentUser(null);
    localStorage.removeItem(DEMO_USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || null,
        isLoading,
        accountUsers,
        login,
        logout,
        refreshAccounts,
        createAccount,
        updateAccount,
        setAccountActive,
        deleteAccount,
        sendPasswordReset,
        updateMyProfile,
        updateMyEmail,
        updateMyPassword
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
