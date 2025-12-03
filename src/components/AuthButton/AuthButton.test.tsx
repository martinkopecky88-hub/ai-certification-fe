import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthButton from './AuthButton';
import { AuthProvider } from '@/contexts/AuthContext';
import * as authApi from '@/services/api/authApi';

vi.mock('@/services/api/authApi');

function renderWithAuth(isAuthenticated: boolean = false) {
  const mockUser = {
    id: 123,
    login: 'testuser',
    avatar_url: 'https://avatar.url',
    name: 'Test User',
    email: 'test@example.com',
  };

  if (isAuthenticated) {
    localStorage.setItem('github_auth_token', 'test_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);
  } else {
    localStorage.clear();
  }

  return render(
    <AuthProvider>
      <AuthButton />
    </AuthProvider>
  );
}

describe('AuthButton', () => {
  it('shows login button when not authenticated', async () => {
    renderWithAuth(false);

    const loginButton = await screen.findByRole('button', { name: /sign in with github/i });
    expect(loginButton).toBeInTheDocument();
  });

  it('calls login on button click', async () => {
    vi.mocked(authApi.initiateOAuthFlow).mockImplementation(() => Promise.resolve());
    renderWithAuth(false);

    const loginButton = await screen.findByRole('button', { name: /sign in with github/i });
    await userEvent.click(loginButton);

    expect(authApi.initiateOAuthFlow).toHaveBeenCalled();
  });

  it('shows user info when authenticated', async () => {
    renderWithAuth(true);

    const username = await screen.findByText('testuser');
    const logoutButton = await screen.findByRole('button', { name: /logout/i });

    expect(username).toBeInTheDocument();
    expect(logoutButton).toBeInTheDocument();
  });

  it('clears auth on logout click', async () => {
    renderWithAuth(true);

    const logoutButton = await screen.findByRole('button', { name: /logout/i });
    await userEvent.click(logoutButton);

    const loginButton = await screen.findByRole('button', { name: /sign in with github/i });
    expect(loginButton).toBeInTheDocument();
    expect(localStorage.getItem('github_auth_token')).toBeNull();
  });
});
