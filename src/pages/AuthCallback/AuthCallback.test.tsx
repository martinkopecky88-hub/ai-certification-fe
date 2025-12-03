import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AuthCallback from './AuthCallback';
import { AuthProvider } from '@/contexts/AuthContext';
import * as authApi from '@/services/api/authApi';

vi.mock('@/services/api/authApi');

describe('AuthCallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete (window as any).location;
    window.location = { assign: vi.fn() } as any;

    // Mock sessionStorage for OAuth flow
    const sessionStorageMock: { [key: string]: string } = {};
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => sessionStorageMock[key] || null,
      setItem: (key: string, value: string) => { sessionStorageMock[key] = value; },
      removeItem: (key: string) => { delete sessionStorageMock[key]; },
      clear: () => { Object.keys(sessionStorageMock).forEach(key => delete sessionStorageMock[key]); },
    });
  });

  it('shows loading state initially', () => {
    // Mock window.location.search with query parameters
    delete (window as any).location;
    window.location = {
      search: '?code=test_code&state=test_state',
      assign: vi.fn()
    } as any;

    // Mock exchangeCodeForToken to never resolve (keeps loading state)
    vi.mocked(authApi.exchangeCodeForToken).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(
      <AuthProvider>
        <AuthCallback />
      </AuthProvider>
    );

    expect(screen.getByText(/completing authentication/i)).toBeInTheDocument();
  });

  it('exchanges code for token and redirects', async () => {
    // Mock window.location.search with query parameters
    delete (window as any).location;
    window.location = {
      search: '?code=test_code&state=test_state',
      assign: vi.fn()
    } as any;

    vi.mocked(authApi.exchangeCodeForToken).mockResolvedValue('new_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue({
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    });

    render(
      <AuthProvider>
        <AuthCallback />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(authApi.exchangeCodeForToken).toHaveBeenCalledWith('test_code', 'test_state');
    });

    await waitFor(() => {
      expect(window.location.assign).toHaveBeenCalledWith('/');
    }, { timeout: 2000 });
  });

  it('shows error for missing code', async () => {
    // Mock window.location.search with no parameters
    delete (window as any).location;
    window.location = {
      search: '',
      assign: vi.fn()
    } as any;

    render(
      <AuthProvider>
        <AuthCallback />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/invalid callback/i)).toBeInTheDocument();
    });
  });

  it('shows error from OAuth', async () => {
    // Mock window.location.search with error parameter
    delete (window as any).location;
    window.location = {
      search: '?error=access_denied',
      assign: vi.fn()
    } as any;

    render(
      <AuthProvider>
        <AuthCallback />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/github oauth error/i)).toBeInTheDocument();
    });
  });
});
