import { GitHubUser, GitHubApiError, Repository } from '@types';

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetches a GitHub user by username
 * @param username GitHub username to fetch
 * @param accessToken Optional GitHub access token for authenticated requests
 * @throws {GitHubApiError} When user not found (404), rate limited (403), or other API errors
 */
export async function fetchGitHubUser(
  username: string,
  accessToken?: string | null
): Promise<GitHubUser> {
  if (!username || username.trim() === '') {
    throw new Error('Username is required');
  }

  const url = `${GITHUB_API_BASE}/users/${username.trim()}`;

  const headers: HeadersInit = {
    'Accept': 'application/vnd.github+json',
  };

  // Add auth token if available
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(url, { headers });

    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubApiError(404, 'No results');
      }
      if (response.status === 403) {
        throw new GitHubApiError(403, 'Rate limit exceeded. Please try again later.');
      }
      throw new GitHubApiError(response.status, `Failed to fetch user: ${response.statusText}`);
    }

    const data: GitHubUser = await response.json();
    return data;
  } catch (error) {
    // Re-throw GitHubApiError as-is
    if (error instanceof GitHubApiError) {
      throw error;
    }
    // Wrap network errors
    throw new GitHubApiError(0, 'Network error. Please check your connection.');
  }
}

/**
 * Fetches user's public repositories
 * @param username GitHub username
 * @param accessToken Optional GitHub access token for authenticated requests
 * @returns Promise<Repository[]> Array of up to 10 repositories
 * @throws {GitHubApiError} When user not found (404), rate limited (403), or other API errors
 */
export async function fetchUserRepositories(
  username: string,
  accessToken?: string | null
): Promise<Repository[]> {
  // Input validation
  if (!username || username.trim() === '') {
    throw new Error('Username is required');
  }

  // GitHub API endpoint with query params
  const url = `${GITHUB_API_BASE}/users/${username.trim()}/repos?sort=updated&per_page=10`;

  // Headers with optional auth
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github+json',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(url, { headers });

    // Error handling - match existing pattern
    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubApiError(404, 'User not found');
      }
      if (response.status === 403) {
        throw new GitHubApiError(403, 'Rate limit exceeded. Please try again later.');
      }
      throw new GitHubApiError(response.status, `Failed to fetch repositories: ${response.statusText}`);
    }

    const data: Repository[] = await response.json();
    return data;
  } catch (error) {
    // Re-throw GitHubApiError as-is
    if (error instanceof GitHubApiError) {
      throw error;
    }
    // Wrap network errors
    throw new GitHubApiError(0, 'Network error. Please check your connection.');
  }
}

/**
 * Formats a GitHub user's join date
 * @param isoDate ISO 8601 date string from GitHub API
 * @returns Formatted string like "Joined 25 Jan 2011"
 */
export function formatJoinDate(isoDate: string): string {
  const date = new Date(isoDate);
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const year = date.getFullYear();
  return `Joined ${day} ${month} ${year}`;
}
