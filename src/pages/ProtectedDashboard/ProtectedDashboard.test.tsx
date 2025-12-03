import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@/contexts/ThemeContext';
import userEvent from '@testing-library/user-event';
import ProtectedDashboard from './ProtectedDashboard';
import { AuthProvider } from '@/contexts/AuthContext';
import * as githubApi from '@/services/api/githubApi';
import * as authApi from '@/services/api/authApi';
import { Repository, AuthUser } from '@types';

// Mock API modules
vi.mock('@/services/api/githubApi', () => ({
  fetchUserRepositories: vi.fn(),
}));

vi.mock('@/services/api/authApi', () => ({
  fetchAuthenticatedUser: vi.fn(),
  initiateOAuthFlow: vi.fn(),
}));

const mockUser: AuthUser = {
  id: 1,
  login: 'testuser',
  avatar_url: 'https://example.com/avatar.jpg',
  name: 'Test User',
  email: 'test@example.com'
};

const mockRepositories: Repository[] = [
  {
    id: 1,
    name: 'test-repo',
    full_name: 'testuser/test-repo',
    description: 'A test repository',
    html_url: 'https://github.com/testuser/test-repo',
    stargazers_count: 42,
    language: 'TypeScript',
    updated_at: '2024-01-15T10:00:00Z'
  }
];

describe('ProtectedDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Mock window.location
    delete (window as any).location;
    window.location = { pathname: '/dashboard', assign: vi.fn() } as any;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderAuthenticated = () => {
    localStorage.setItem('github_auth_token', 'test_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);
    vi.mocked(githubApi.fetchUserRepositories).mockResolvedValue(mockRepositories);

    return render(
      <ThemeProvider>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );
  };

  const renderUnauthenticated = () => {
    localStorage.clear();

    return render(
      <ThemeProvider>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );
  };

  it('should redirect to home if not authenticated', async () => {
    renderUnauthenticated();

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });
  });

  it('should show loading spinner during auth check', () => {
    vi.mocked(authApi.fetchAuthenticatedUser).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    localStorage.setItem('github_auth_token', 'test_token');

    render(
      <ThemeProvider>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should fetch and display repositories when authenticated', async () => {
    renderAuthenticated();

    await waitFor(() => {
      expect(screen.getByText('My Repositories')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(githubApi.fetchUserRepositories).toHaveBeenCalledWith('testuser', 'test_token');
    });

    await waitFor(() => {
      expect(screen.getByText('test-repo')).toBeInTheDocument();
    });
  });

  it('should display error message on fetch failure', async () => {
    localStorage.setItem('github_auth_token', 'test_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);
    vi.mocked(githubApi.fetchUserRepositories).mockRejectedValue(
      new Error('Failed to load repositories')
    );

    render(
      <ThemeProvider>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to load repositories/)).toBeInTheDocument();
    });
  });

  it('should navigate to home when back button clicked', async () => {
    renderAuthenticated();

    await waitFor(() => {
      expect(screen.getByText('My Repositories')).toBeInTheDocument();
    });

    const backButton = screen.getByRole('button', { name: /back to search/i });
    await userEvent.click(backButton);

    expect(window.location.pathname).toBe('/');
  });

  it('should show empty state when user has no repositories', async () => {
    localStorage.setItem('github_auth_token', 'test_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);
    vi.mocked(githubApi.fetchUserRepositories).mockResolvedValue([]);

    render(
      <ThemeProvider>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('No public repositories found')).toBeInTheDocument();
    });
  });
});
