'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchApi, setAccessToken } from '@/shared/lib/api';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<string | null>;
  updateProfile: (data: Partial<User>) => Promise<User>;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

interface LoginResponse {
  status: string;
  message: string;
  tokens: { refresh: string; access: string };
  user: User;
  is_admin: boolean;
}

interface RegisterResponse {
  status: string;
  message: string;
  tokens: { refresh: string; access: string };
  user: User;
  is_admin: boolean;
}

interface ProfileResponse {
  status: string;
  data: User;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshToken = async (): Promise<string | null> => {
    const refresh = localStorage.getItem('refresh_token');
    if (!refresh) return null;
    try {
      const response = await fetchApi<{ access: string }>('/auth/token/refresh/', {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      });
      setAccessToken(response.access);
      localStorage.setItem('access_token', response.access);
      return response.access;
    } catch {
      return null;
    }
  };

  const login = async (username: string, password: string): Promise<void> => {
    const response = await fetchApi<LoginResponse>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (response.status === 'error') {
      throw new Error((response as any).message || 'Login failed');
    }
    const { tokens, user: userData } = response;
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    setAccessToken(tokens.access);
    setUser(userData);
  };

  const register = async (data: RegisterData): Promise<void> => {
    const response = await fetchApi<RegisterResponse>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response.status === 'error') {
      throw new Error((response as any).message || 'Registration failed');
    }
    const { tokens, user: userData } = response;
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    setAccessToken(tokens.access);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setAccessToken(null);
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>): Promise<User> => {
    const response = await fetchApi<ProfileResponse>('/auth/profile/', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (response.status === 'error') {
      throw new Error((response as any).message || 'Update failed');
    }
    setUser(response.data);
    return response.data;
  };

  // Init: try to load user profile from stored token
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('access_token');
      if (storedToken) {
        setAccessToken(storedToken);
        try {
          const response = await fetchApi<ProfileResponse>('/auth/profile/');
          if (response.status === 'success') {
            setUser(response.data);
          } else {
            // Token invalid, try refresh
            const refreshed = await refreshToken();
            if (refreshed) {
              const retryResponse = await fetchApi<ProfileResponse>('/auth/profile/');
              if (retryResponse.status === 'success') {
                setUser(retryResponse.data);
              } else {
                logout();
              }
            } else {
              logout();
            }
          }
        } catch {
          // Network error or other, try refresh
          const refreshed = await refreshToken();
          if (refreshed) {
            try {
              const retryResponse = await fetchApi<ProfileResponse>('/auth/profile/');
              if (retryResponse.status === 'success') {
                setUser(retryResponse.data);
              } else {
                logout();
              }
            } catch {
              logout();
            }
          } else {
            logout();
          }
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const value: AuthContextType = {
    user,
    isAdmin: user?.is_staff || false,
    loading,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
