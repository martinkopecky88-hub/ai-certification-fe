import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchGitHubUser, formatJoinDate } from './githubApi';
import { GitHubApiError } from '@types';

describe('fetchGitHubUser', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches user successfully', async () => {
    const mockUser = {
      login: 'octocat',
      id: 583231,
      avatar_url: 'https://avatars.githubusercontent.com/u/583231',
      name: 'The Octocat',
      bio: null,
      location: 'San Francisco',
      blog: '',
      public_repos: 8,
      followers: 1000,
      following: 0,
      created_at: '2011-01-25T18:44:36Z',
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    } as Response);

    const result = await fetchGitHubUser('octocat');

    expect(fetch).toHaveBeenCalledWith('https://api.github.com/users/octocat');
    expect(result).toEqual(mockUser);
  });

  it('throws GitHubApiError with 404 when user not found', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    const error = await fetchGitHubUser('nonexistentuser123456789').catch(e => e);

    expect(error).toBeInstanceOf(GitHubApiError);
    expect(error.message).toBe('No results');
  });

  it('throws GitHubApiError with 403 when rate limited', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 403,
    } as Response);

    await expect(fetchGitHubUser('octocat'))
      .rejects.toThrow('Rate limit exceeded');
  });

  it('handles network errors', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('Network failure'));

    await expect(fetchGitHubUser('octocat'))
      .rejects.toThrow('Network error');
  });

  it('trims whitespace from username', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ login: 'octocat' }),
    } as Response);

    await fetchGitHubUser('  octocat  ');

    expect(fetch).toHaveBeenCalledWith('https://api.github.com/users/octocat');
  });

  it('throws error for empty username', async () => {
    await expect(fetchGitHubUser('')).rejects.toThrow('Username is required');
    await expect(fetchGitHubUser('   ')).rejects.toThrow('Username is required');
  });
});

describe('formatJoinDate', () => {
  it('formats ISO date correctly', () => {
    expect(formatJoinDate('2011-01-25T18:44:36Z')).toBe('Joined 25 Jan 2011');
    expect(formatJoinDate('2008-03-15T12:00:00Z')).toBe('Joined 15 Mar 2008');
  });
});
