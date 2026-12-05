import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCurrentUser } from '../services/authService';

const AuthContext = createContext(null);

export const AUTH_USER_QUERY_KEY = ['auth', 'currentUser'];

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem('rekids_token'));

  const initialStoredUser = useMemo(() => {
    try {
      const saved = localStorage.getItem('rekids_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, []);

  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: AUTH_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
    enabled: Boolean(token),
    initialData: initialStoredUser || undefined,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  useEffect(() => {
    if (isError && error?.status === 401) {
      logout();
    }
  }, [isError, error]);

  // مزامنة بيانات البروفايل القادمة من /auth/profile مع localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('rekids_user', JSON.stringify(user));
    }
  }, [user]);

  const setSession = (authResponse) => {
    const receivedToken =
      authResponse?.accessToken ||
      authResponse?.token ||
      authResponse?.data?.accessToken;

    const receivedUser =
      authResponse?.user || authResponse?.data?.user || null;

    if (receivedToken) {
      localStorage.setItem('rekids_token', receivedToken);
      setToken(receivedToken);
    }

    if (receivedUser) {
      localStorage.setItem('rekids_user', JSON.stringify(receivedUser));
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, receivedUser);
    }
  };

  const logout = () => {
    localStorage.removeItem('rekids_token');
    localStorage.removeItem('rekids_user');
    setToken(null);
    queryClient.removeQueries({ queryKey: AUTH_USER_QUERY_KEY });
  };

  const value = useMemo(
    () => ({
      user: user || null,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      setSession,
      logout,
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}