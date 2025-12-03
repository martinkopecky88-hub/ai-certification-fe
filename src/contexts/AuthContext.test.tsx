import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import * as authApi from '@/services/api/authApi';

vi.mock('@/services/api/authApi');

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with no user', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('restores token from localStorage', async () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    localStorage.setItem('github_auth_token', 'stored_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('clears invalid token from localStorage', async () => {
    localStorage.setItem('github_auth_token', 'invalid_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockRejectedValue(new Error('Invalid token'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('github_auth_token')).toBeNull();
  });

  it('calls initiateOAuthFlow on login', () => {
    vi.mocked(authApi.initiateOAuthFlow).mockImplementation(() => Promise.resolve());

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login();
    });

    expect(authApi.initiateOAuthFlow).toHaveBeenCalled();
  });

  it('clears user and token on logout', async () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.setAccessToken('test_token');
    });

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.accessToken).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('github_auth_token')).toBeNull();
  });

  it('throws error when used outside provider', () => {
    expect(() => {
      renderHook(() => useAuth());
    }).toThrow('useAuth must be used within AuthProvider');
  });
});
