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
  description: string | null;        // Can be null
  html_url: string;                  // Link to GitHub repo
  stargazers_count: number;          // Stars count
  language: string | null;           // Primary language (can be null)
  updated_at: string;                // Last updated (ISO 8601 date string)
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

// ===== AUTH TYPES =====

export interface AuthUser {
  id: number;
  login: string;
  avatar_url: string;
  name: string | null;
  email: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export class AuthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}
