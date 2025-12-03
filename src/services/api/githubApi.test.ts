import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchGitHubUser, fetchUserRepositories, formatJoinDate } from './githubApi';
import { GitHubApiError, Repository } from '@types';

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

    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/users/octocat',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Accept': 'application/vnd.github+json',
        })
      })
    );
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

    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/users/octocat',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Accept': 'application/vnd.github+json',
        })
      })
    );
  });

  it('throws error for empty username', async () => {
    await expect(fetchGitHubUser('')).rejects.toThrow('Username is required');
    await expect(fetchGitHubUser('   ')).rejects.toThrow('Username is required');
  });
});

describe('fetchUserRepositories', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should fetch user repositories successfully', async () => {
    const mockRepos: Repository[] = [
      {
        id: 1,
        name: 'test-repo',
        full_name: 'user/test-repo',
        description: 'Test repository',
        html_url: 'https://github.com/user/test-repo',
        stargazers_count: 42,
        language: 'TypeScript',
        updated_at: '2024-01-15T10:00:00Z'
      }
    ];

    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockRepos),
      } as Response)
    ));

    const result = await fetchUserRepositories('testuser', 'token123');

    expect(result).toEqual(mockRepos);
    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/users/testuser/repos?sort=updated&per_page=10',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Accept': 'application/vnd.github+json',
          'Authorization': 'Bearer token123'
        })
      })
    );
  });

  it('should fetch repositories without auth token', async () => {
    const mockRepos: Repository[] = [];

    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockRepos),
      } as Response)
    ));

    const result = await fetchUserRepositories('testuser');

    expect(result).toEqual(mockRepos);
    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/users/testuser/repos?sort=updated&per_page=10',
      expect.objectContaining({
        headers: expect.not.objectContaining({
          'Authorization': expect.anything()
        })
      })
    );
  });

  it('should throw GitHubApiError on 404', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 404,
      } as Response)
    ));

    await expect(fetchUserRepositories('nonexistent')).rejects.toThrow(GitHubApiError);
    await expect(fetchUserRepositories('nonexistent')).rejects.toThrow('User not found');
  });

  it('should throw GitHubApiError on 403 rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 403,
      } as Response)
    ));

    await expect(fetchUserRepositories('testuser')).rejects.toThrow(GitHubApiError);
    await expect(fetchUserRepositories('testuser')).rejects.toThrow(/Rate limit exceeded/);
  });

  it('should throw GitHubApiError on network error', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network failure'))));

    await expect(fetchUserRepositories('testuser')).rejects.toThrow(GitHubApiError);
    await expect(fetchUserRepositories('testuser')).rejects.toThrow(/Network error/);
  });

  it('should throw error for empty username', async () => {
    await expect(fetchUserRepositories('')).rejects.toThrow('Username is required');
    await expect(fetchUserRepositories('   ')).rejects.toThrow('Username is required');
  });
});

describe('formatJoinDate', () => {
  it('formats ISO date correctly', () => {
    expect(formatJoinDate('2011-01-25T18:44:36Z')).toBe('Joined 25 Jan 2011');
    expect(formatJoinDate('2008-03-15T12:00:00Z')).toBe('Joined 15 Mar 2008');
  });
});
