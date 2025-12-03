import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { AuthUser, AuthState } from '@types';
import { initiateOAuthFlow, fetchAuthenticatedUser } from '@/services/api/authApi';

interface AuthContextType extends AuthState {
  login: () => void;
  logout: () => void;
  setAccessToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_STORAGE_KEY = 'github_auth_token';

// Get token from localStorage
function getStoredToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(getStoredToken);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Persist token to localStorage
  useEffect(() => {
    if (accessToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [accessToken]);

  // Validate token and fetch user on mount or token change
  useEffect(() => {
    async function initializeAuth() {
      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Validate token by fetching user
        const userData = await fetchAuthenticatedUser(accessToken);
        setUser(userData);
      } catch (err) {
        // Token is invalid, clear it
        console.error('Token validation failed:', err);
        setAccessToken(null);
        setUser(null);
        setError('Session expired. Please login again.');
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, [accessToken]);

  const login = () => {
    setError(null);
    initiateOAuthFlow();
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    setError(null);
  };

  const isAuthenticated = Boolean(accessToken && user);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated,
      isLoading,
      error,
      login,
      logout,
      setAccessToken,
    }),
    [user, accessToken, isAuthenticated, isLoading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
