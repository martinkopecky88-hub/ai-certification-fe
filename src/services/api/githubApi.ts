import { GitHubUser, GitHubApiError } from '@types';

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetches a GitHub user by username
 * @throws {GitHubApiError} When user not found (404), rate limited (403), or other API errors
 */
export async function fetchGitHubUser(username: string): Promise<GitHubUser> {
  if (!username || username.trim() === '') {
    throw new Error('Username is required');
  }

  const url = `${GITHUB_API_BASE}/users/${username.trim()}`;

  try {
    const response = await fetch(url);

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
