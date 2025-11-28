// Global type definitions
export interface User {
  id: string;
  login: string;
  avatar_url: string;
  // Add more GitHub user fields as needed
}

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  // Add more repository fields as needed
}

// GitHub API response type
export interface GitHubUser {
  login: string;              // Username
  id: number;                 // User ID
  avatar_url: string;         // Profile picture URL
  name: string | null;        // Full name (can be null)
  bio: string | null;         // User bio (can be null)
  location: string | null;    // Location (can be null)
  blog: string;               // Website (empty string "" if not set)
  public_repos: number;       // Repository count
  followers: number;          // Follower count
  following: number;          // Following count
  created_at: string;         // ISO 8601 date string
}

// API error type
export class GitHubApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

// Search state type
export interface SearchState {
  loading: boolean;
  error: string | null;
  user: GitHubUser | null;
}
