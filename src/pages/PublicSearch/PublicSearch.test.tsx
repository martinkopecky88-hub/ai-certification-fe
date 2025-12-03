import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import PublicSearch from './PublicSearch';
import * as githubApi from '@/services/api/githubApi';
import { GitHubApiError } from '@types';

vi.mock('@/services/api/authApi');

vi.mock('@/services/api/githubApi', () => ({
  fetchGitHubUser: vi.fn(),
  formatJoinDate: (date: string) => {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const year = d.getFullYear();
    return `Joined ${day} ${month} ${year}`;
  },
}));

const mockUser = {
  login: 'octocat',
  id: 583231,
  avatar_url: 'https://avatars.githubusercontent.com/u/583231',
  name: 'The Octocat',
  bio: 'GitHub mascot',
  location: 'San Francisco',
  blog: 'https://github.blog',
  public_repos: 8,
  followers: 1000,
  following: 5,
  created_at: '2011-01-25T18:44:36Z',
};

describe('PublicSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders dashboard with search bar', () => {
    render(
      <AuthProvider>
        <ThemeProvider>
          <PublicSearch />
        </ThemeProvider>
      </AuthProvider>
    );

    expect(screen.getByText('devfinder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search github username/i)).toBeInTheDocument();
  });

  it('searches for user and displays profile', async () => {
    vi.mocked(githubApi.fetchGitHubUser).mockResolvedValueOnce(mockUser);

    render(
      <AuthProvider>
        <ThemeProvider>
          <PublicSearch />
        </ThemeProvider>
      </AuthProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, 'octocat');
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('The Octocat')).toBeInTheDocument();
    });

    expect(screen.getByText('@octocat')).toBeInTheDocument();
    expect(screen.getByText('GitHub mascot')).toBeInTheDocument();
  });

  it('displays error when user not found', async () => {
    vi.mocked(githubApi.fetchGitHubUser).mockRejectedValueOnce(
      new GitHubApiError(404, 'No results')
    );

    render(
      <AuthProvider>
        <ThemeProvider>
          <PublicSearch />
        </ThemeProvider>
      </AuthProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, 'nonexistentuser');
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('No results')).toBeInTheDocument();
    });
  });

  it('shows loading state during search', async () => {
    vi.mocked(githubApi.fetchGitHubUser).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockUser), 100))
    );

    render(
      <AuthProvider>
        <ThemeProvider>
          <PublicSearch />
        </ThemeProvider>
      </AuthProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, 'octocat');
    await userEvent.click(button);

    expect(screen.getByRole('button', { name: /searching/i })).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText('The Octocat')).toBeInTheDocument();
    });
  });

  it('clears previous results before new search', async () => {
    vi.mocked(githubApi.fetchGitHubUser)
      .mockResolvedValueOnce(mockUser)
      .mockResolvedValueOnce({ ...mockUser, login: 'anotheruser', name: 'Another User' });

    render(
      <AuthProvider>
        <ThemeProvider>
          <PublicSearch />
        </ThemeProvider>
      </AuthProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    // First search
    await userEvent.type(input, 'octocat');
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('The Octocat')).toBeInTheDocument();
    });

    // Second search
    await userEvent.clear(input);
    await userEvent.type(input, 'anotheruser');
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Another User')).toBeInTheDocument();
    });

    expect(screen.queryByText('The Octocat')).not.toBeInTheDocument();
  });
});
