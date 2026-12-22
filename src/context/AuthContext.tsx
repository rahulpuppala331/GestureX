import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { apiService } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  register: (name: string, email: string) => Promise<void>;
  logout: () => void;
  switchDemoUser: (role: 'learner' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('gesturex_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function initAuth() {
      const storedToken = localStorage.getItem('gesturex_token');
      if (storedToken) {
        try {
          const profile = await apiService.getMe(storedToken);
          setUser(profile);
          setToken(storedToken);
        } catch (err) {
          console.warn('Stored token invalid, falling back to default learner demo:', err);
          // Auto-login default demo learner so user is never empty
          await switchDemoUser('learner');
        }
      } else {
        // Automatically log in default demo learner for frictionless exploration
        await switchDemoUser('learner');
      }
      setIsLoading(false);
    }
    initAuth();
  }, []);

  const login = async (email: string) => {
    setIsLoading(true);
    try {
      const res = await apiService.login(email);
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('gesturex_token', res.token);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string) => {
    setIsLoading(true);
    try {
      const res = await apiService.register(name, email);
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('gesturex_token', res.token);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('gesturex_token');
  };

  const switchDemoUser = async (role: 'learner' | 'admin') => {
    setIsLoading(true);
    try {
      const email = role === 'admin' ? 'admin@gesturex.org' : 'learner@gesturex.org';
      const res = await apiService.login(email);
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('gesturex_token', res.token);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
