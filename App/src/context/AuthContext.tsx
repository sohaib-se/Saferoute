import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserSession, getUserSession, saveUserSession, clearUserSession } from '../lib/session';
import { authenticateUser, LoginParams, AuthResult } from '../services/authService';
import { invalidateCache } from '../lib/dataCache';
import { clearAllPersistentCache } from '../lib/persistentCache';
import { registerPushToken } from '../services/pushService';

interface AuthContextType {
  user: UserSession | null;
  role: 'driver' | 'parent' | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (params: LoginParams & { rememberMe?: boolean }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  setUserDirectly: (session: UserSession | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const saved = await getUserSession();
        if (saved?.rememberMe) {
          // Restore the session — user chose to stay logged in
          setUser(saved);
          registerPushToken(saved.userId, saved.role).catch(() => {});
        } else {
          // No "remember me" preference: always start fresh
          await clearUserSession();
          setUser(null);
        }
      } catch (e) {
        console.error('Session initialization failed:', e);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (params: LoginParams & { rememberMe?: boolean }): Promise<AuthResult> => {
    setIsLoading(true);
    try {
      const res = await authenticateUser(params);
      if (res.success && res.user) {
        const session: UserSession = { ...res.user, rememberMe: params.rememberMe ?? false };
        setUser(session);
        registerPushToken(session.userId, session.role).catch(() => {});
        if (params.rememberMe) {
          // Only persist the session when the user explicitly opts in
          await saveUserSession(session);
        }
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await clearUserSession();
      // Clear all cached data so a subsequent login starts with fresh data
      invalidateCache();
      await clearAllPersistentCache();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const setUserDirectly = (session: UserSession | null) => {
    setUser(session);
    if (session) {
      saveUserSession(session);
      registerPushToken(session.userId, session.role).catch(() => {});
    } else {
      clearUserSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : null,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        setUserDirectly,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
