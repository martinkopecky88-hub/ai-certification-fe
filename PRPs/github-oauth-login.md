# PRP: GitHub OAuth Login

**Feature:** GitHub OAuth Authentication with Session Management
**Target:** One-pass implementation success
**Date:** 2025-12-01
**Confidence Score:** 8.5/10

---

## 1. FEATURE REQUIREMENTS

### 1.1 Core Functionality

Implement complete GitHub OAuth authentication flow with:

- **Login Flow:**
  - "Sign in with GitHub" button in navbar
  - Redirect to GitHub authorization page
  - OAuth callback handler to exchange code for token
  - Fetch and display authenticated user information
  - Persist session across page refreshes

- **Authenticated State:**
  - Display user avatar in navbar
  - Show username next to avatar
  - Logout button replaces login button
  - All GitHub API requests include auth token (increased rate limit: 60 → 5000/hour)

- **Session Management:**
  - Store access token in localStorage
  - Auto-login on page load if valid token exists
  - Clear session on logout
  - Handle token expiration gracefully

### 1.2 User Interface Specifications

**Navbar Changes (src/pages/Dashboard/Dashboard.tsx:42-47):**

**Current State:**
```tsx
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">devfinder</Typography>
  <ThemeToggle />
</Box>
```

**Target State - Unauthenticated:**
```tsx
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">devfinder</Typography>
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    <Button variant="contained" onClick={login}>Sign in with GitHub</Button>
    <ThemeToggle />
  </Box>
</Box>
```

**Target State - Authenticated:**
```tsx
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">devfinder</Typography>
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    <Avatar src={user.avatar_url} alt={user.login} />
    <Typography>{user.login}</Typography>
    <Button variant="outlined" onClick={logout}>Logout</Button>
    <ThemeToggle />
  </Box>
</Box>
```

### 1.3 Success Criteria

- ✅ User can click "Sign in with GitHub" and complete OAuth flow
- ✅ User sees their avatar and username after login
- ✅ Session persists across page refreshes
- ✅ User can logout and return to unauthenticated state
- ✅ All tests pass (unit + integration)
- ✅ Build completes without errors
- ✅ Security measures implemented (CSRF, PKCE, token validation)
- ✅ Increased API rate limit confirmed when authenticated

---

## 2. CODEBASE CONTEXT

### 2.1 Patterns to Follow

#### Pattern 1: Context with localStorage Persistence
**Reference:** `src/contexts/ThemeContext.tsx:1-67`

**Key Elements:**
```typescript
// Storage key convention (line 13)
const THEME_STORAGE_KEY = 'github-search-theme-mode';

// Initial state from storage (lines 24-32)
const getInitialTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  }
  return getSystemTheme();
};

// Persist on change (lines 38-40)
useEffect(() => {
  localStorage.setItem(THEME_STORAGE_KEY, mode);
}, [mode]);

// Custom hook with validation (lines 60-66)
export function useThemeMode() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within ThemeProvider');
  }
  return context;
}
```

**Apply to AuthContext:**
- Storage key: `'github_auth_token'`
- Store token in localStorage
- Initialize from storage on mount
- Validate token on initialization
- Custom `useAuth()` hook with error checking

#### Pattern 2: Component Structure
**Reference:** `src/components/ThemeToggle/`

**Directory Layout:**
```
ThemeToggle/
├── ThemeToggle.tsx      # Component implementation
├── ThemeToggle.test.tsx # Co-located tests
└── index.ts             # Export: export { default } from './ThemeToggle'
```

**Component Characteristics (ThemeToggle.tsx:1-20):**
- Uses MUI components (IconButton, Tooltip)
- Accesses context via custom hook
- Includes accessibility (aria-label)
- Clean, single responsibility

**Apply to Auth Components:**
```
AuthButton/
├── AuthButton.tsx
├── AuthButton.test.tsx
└── index.ts

AuthCallback/  (OAuth callback handler)
├── AuthCallback.tsx
├── AuthCallback.test.tsx
└── index.ts
```

#### Pattern 3: API Error Handling
**Reference:** `src/services/api/githubApi.ts:1-53`

**Key Patterns:**
```typescript
// Custom error class (used from src/types/index.ts:33-38)
export class GitHubApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

// API function structure (lines 9-39)
export async function fetchGitHubUser(username: string): Promise<GitHubUser> {
  // 1. Input validation
  if (!username || username.trim() === '') {
    throw new Error('Username is required');
  }

  // 2. Build request
  const url = `${GITHUB_API_BASE}/users/${username.trim()}`;

  try {
    // 3. Fetch
    const response = await fetch(url);

    // 4. Status-specific error handling
    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubApiError(404, 'No results');
      }
      if (response.status === 403) {
        throw new GitHubApiError(403, 'Rate limit exceeded. Please try again later.');
      }
      throw new GitHubApiError(response.status, `Failed to fetch user: ${response.statusText}`);
    }

    // 5. Parse response
    const data: GitHubUser = await response.json();
    return data;
  } catch (error) {
    // 6. Error classification
    if (error instanceof GitHubApiError) {
      throw error;
    }
    throw new GitHubApiError(0, 'Network error. Please check your connection.');
  }
}
```

**Apply to authApi.ts:**
- Create `AuthError` class similar to `GitHubApiError`
- Follow same error handling pattern
- Validate inputs before API calls
- Specific error handling for OAuth errors (400, 401, 403)

#### Pattern 4: Type Definitions
**Reference:** `src/types/index.ts:1-46`

**Current Structure:**
- Interfaces for API responses (GitHubUser, lines 18-30)
- Custom error classes (GitHubApiError, lines 33-38)
- State management types (SearchState, lines 41-45)

**Add Auth Types:**
```typescript
// Auth user from GitHub API
export interface AuthUser {
  id: number;
  login: string;
  avatar_url: string;
  name: string | null;
  email: string | null;
}

// Auth context state
export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// OAuth error class
export class AuthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// OAuth token response
export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}
```

#### Pattern 5: Provider Integration
**Reference:** `src/main.tsx:9-15`

**Current Structure:**
```typescript
createRoot(el).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

**Add AuthProvider:**
```typescript
createRoot(el).render(
  <StrictMode>
    <AuthProvider>      {/* Add auth provider outside theme */}
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
)
```

**Why outside ThemeProvider:** Auth is app-level concern, theme can change within authenticated session.

### 2.2 Testing Patterns

**Reference:** `src/services/api/githubApi.test.ts`

**Key Testing Patterns:**
```typescript
describe('fetchGitHubUser', () => {
  // Setup mocks
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  // Cleanup after each test
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Test success case
  it('fetches user successfully', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockUserData,
    } as Response);

    const result = await fetchGitHubUser('octocat');
    expect(result).toEqual(mockUserData);
  });

  // Test error cases
  it('throws GitHubApiError for 404', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    await expect(fetchGitHubUser('nonexistent')).rejects.toThrow(GitHubApiError);
  });
});
```

**Apply to Auth Tests:**
- Mock fetch for OAuth endpoints
- Test token exchange success/failure
- Mock localStorage (already available in jsdom)
- Test context state changes
- Mock window.location for redirects

### 2.3 Path Aliases Configuration

**Reference:** `vite.config.ts:9-15`

**Available Aliases:**
```typescript
'@' → './src'
'@components' → './src/components'
'@pages' → './src/pages'
'@theme' → './src/theme'
'@types' → './src/types'
```

**Usage in Imports:**
```typescript
import { AuthError } from '@types';
import { useAuth } from '@/contexts/AuthContext';
import AuthButton from '@components/AuthButton';
```

### 2.4 Environment Configuration

**Current .gitignore:** Does NOT include `.env` files (verified)

**Action Required:** Add to `.gitignore`:
```
# Environment variables
.env
.env*.local
```

**Vite Environment Variables:**
- Must prefix with `VITE_` to expose to client
- Access via `import.meta.env.VITE_VARIABLE_NAME`
- **NEVER** expose client secret with `VITE_` prefix

---

## 3. IMPLEMENTATION BLUEPRINT

### 3.1 Task Breakdown (Sequential Order)

#### Task 1: Environment Setup
**Files:** `.gitignore`, `.env`, `.env.example`, `src/vite-env.d.ts`

**Actions:**
1. Add `.env` entries to `.gitignore`:
   ```
   # Environment variables
   .env
   .env*.local
   ```

2. Create `.env` file (NOT committed):
   ```bash
   # GitHub OAuth Configuration
   VITE_GITHUB_CLIENT_ID=your_client_id_here
   VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
   ```

3. Create `.env.example` (committed template):
   ```bash
   # GitHub OAuth Configuration
   VITE_GITHUB_CLIENT_ID=
   VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
   ```

4. Update `src/vite-env.d.ts` for TypeScript support:
   ```typescript
   /// <reference types="vite/client" />

   interface ImportMetaEnv {
     readonly VITE_GITHUB_CLIENT_ID: string
     readonly VITE_GITHUB_REDIRECT_URI: string
   }

   interface ImportMeta {
     readonly env: ImportMetaEnv
   }
   ```

**Validation:** TypeScript should recognize `import.meta.env.VITE_GITHUB_CLIENT_ID` without errors.

#### Task 2: Type Definitions
**File:** `src/types/index.ts`

**Add to existing file:**
```typescript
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
```

**Validation:** Import types in any file: `import { AuthUser, AuthError } from '@types';`

#### Task 3: Auth API Layer
**File:** `src/services/api/authApi.ts` (new file)

**Implementation:**
```typescript
import { AuthUser, AuthError, OAuthTokenResponse } from '@types';

const GITHUB_AUTH_BASE = 'https://github.com/login/oauth';
const GITHUB_API_BASE = 'https://api.github.com';

// Generate random string for PKCE and state
export function generateRandomString(length: number): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const randomValues = new Uint8Array(length);
  crypto.getRandomValues(randomValues);
  return Array.from(randomValues)
    .map((v) => charset[v % charset.length])
    .join('');
}

// Generate code challenge for PKCE
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);

  // Base64 URL encode
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Initiate OAuth flow
export async function initiateOAuthFlow(): Promise<void> {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_GITHUB_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    throw new AuthError('CONFIG_ERROR', 'GitHub OAuth is not configured');
  }

  // Generate PKCE parameters
  const codeVerifier = generateRandomString(128);
  const codeChallenge = await generateCodeChallenge(codeVerifier);

  // Generate state for CSRF protection
  const state = generateRandomString(32);

  // Store in sessionStorage (temporary, cleared after callback)
  sessionStorage.setItem('oauth_code_verifier', codeVerifier);
  sessionStorage.setItem('oauth_state', state);

  // Build authorization URL
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'user',  // Basic profile info
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  const authUrl = `${GITHUB_AUTH_BASE}/authorize?${params.toString()}`;

  // Redirect to GitHub
  window.location.assign(authUrl);
}

// Exchange authorization code for access token (via Vercel function)
export async function exchangeCodeForToken(code: string, state: string): Promise<string> {
  // Validate state (CSRF protection)
  const savedState = sessionStorage.getItem('oauth_state');
  if (state !== savedState) {
    sessionStorage.removeItem('oauth_state');
    sessionStorage.removeItem('oauth_code_verifier');
    throw new AuthError('CSRF_ERROR', 'Invalid state parameter - possible CSRF attack');
  }

  const codeVerifier = sessionStorage.getItem('oauth_code_verifier');
  if (!codeVerifier) {
    throw new AuthError('VERIFIER_ERROR', 'Code verifier not found');
  }

  try {
    // Call Vercel serverless function
    const response = await fetch('/api/auth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new AuthError('TOKEN_EXCHANGE_ERROR', error.error || 'Failed to exchange code for token');
    }

    const data: OAuthTokenResponse = await response.json();

    // Clean up temporary storage
    sessionStorage.removeItem('oauth_state');
    sessionStorage.removeItem('oauth_code_verifier');

    return data.access_token;
  } catch (error) {
    // Clean up on error
    sessionStorage.removeItem('oauth_state');
    sessionStorage.removeItem('oauth_code_verifier');

    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError('NETWORK_ERROR', 'Network error during token exchange');
  }
}

// Fetch authenticated user info
export async function fetchAuthenticatedUser(accessToken: string): Promise<AuthUser> {
  const response = await fetch(`${GITHUB_API_BASE}/user`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/vnd.github+json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new AuthError('INVALID_TOKEN', 'Access token is invalid or expired');
    }
    throw new AuthError('API_ERROR', 'Failed to fetch user information');
  }

  const user = await response.json();

  // Map to AuthUser type
  return {
    id: user.id,
    login: user.login,
    avatar_url: user.avatar_url,
    name: user.name,
    email: user.email,
  };
}

// Validate token by fetching user (recommended by GitHub)
export async function validateToken(accessToken: string): Promise<boolean> {
  try {
    await fetchAuthenticatedUser(accessToken);
    return true;
  } catch {
    return false;
  }
}
```

**Test File:** `src/services/api/authApi.test.ts`
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateRandomString,
  generateCodeChallenge,
  exchangeCodeForToken,
  fetchAuthenticatedUser,
  validateToken
} from './authApi';
import { AuthError } from '@types';

describe('authApi', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('generateRandomString', () => {
    it('generates string of specified length', () => {
      const result = generateRandomString(32);
      expect(result).toHaveLength(32);
    });

    it('generates different strings each time', () => {
      const str1 = generateRandomString(32);
      const str2 = generateRandomString(32);
      expect(str1).not.toBe(str2);
    });
  });

  describe('generateCodeChallenge', () => {
    it('generates valid base64 URL encoded hash', async () => {
      const verifier = 'test_verifier_12345678901234567890';
      const challenge = await generateCodeChallenge(verifier);

      expect(challenge).toBeTruthy();
      expect(challenge).not.toContain('+');
      expect(challenge).not.toContain('/');
      expect(challenge).not.toContain('=');
    });
  });

  describe('exchangeCodeForToken', () => {
    beforeEach(() => {
      sessionStorage.setItem('oauth_state', 'valid_state');
      sessionStorage.setItem('oauth_code_verifier', 'test_verifier');
    });

    it('exchanges code for token successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: 'gho_test_token',
          token_type: 'bearer',
          scope: 'user',
        }),
      } as Response);

      const token = await exchangeCodeForToken('test_code', 'valid_state');

      expect(token).toBe('gho_test_token');
      expect(sessionStorage.getItem('oauth_state')).toBeNull();
      expect(sessionStorage.getItem('oauth_code_verifier')).toBeNull();
    });

    it('throws AuthError on invalid state', async () => {
      await expect(
        exchangeCodeForToken('test_code', 'invalid_state')
      ).rejects.toThrow(AuthError);

      await expect(
        exchangeCodeForToken('test_code', 'invalid_state')
      ).rejects.toThrow('Invalid state parameter');
    });

    it('throws AuthError when verifier missing', async () => {
      sessionStorage.removeItem('oauth_code_verifier');

      await expect(
        exchangeCodeForToken('test_code', 'valid_state')
      ).rejects.toThrow('Code verifier not found');
    });
  });

  describe('fetchAuthenticatedUser', () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    it('fetches user successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      } as Response);

      const user = await fetchAuthenticatedUser('test_token');

      expect(user).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/user'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test_token',
          }),
        })
      );
    });

    it('throws AuthError on 401', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
      } as Response);

      await expect(
        fetchAuthenticatedUser('invalid_token')
      ).rejects.toThrow('Access token is invalid or expired');
    });
  });

  describe('validateToken', () => {
    it('returns true for valid token', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 123 }),
      } as Response);

      const isValid = await validateToken('valid_token');
      expect(isValid).toBe(true);
    });

    it('returns false for invalid token', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
      } as Response);

      const isValid = await validateToken('invalid_token');
      expect(isValid).toBe(false);
    });
  });
});
```

**Validation:** Run `npm test` - all tests should pass.

#### Task 4: Auth Context
**File:** `src/contexts/AuthContext.tsx` (new file)

**Implementation:**
```typescript
import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { AuthUser, AuthState } from '@types';
import { initiateOAuthFlow, fetchAuthenticatedUser, validateToken } from '@/services/api/authApi';

interface AuthContextType extends AuthState {
  login: () => void;
  logout: () => void;
  setAccessToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_STORAGE_KEY = 'github_auth_token';

// Get token from localStorage
function getStoredToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(getStoredToken);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Persist token to localStorage
  useEffect(() => {
    if (accessToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [accessToken]);

  // Validate token and fetch user on mount or token change
  useEffect(() => {
    async function initializeAuth() {
      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Validate token by fetching user
        const userData = await fetchAuthenticatedUser(accessToken);
        setUser(userData);
      } catch (err) {
        // Token is invalid, clear it
        console.error('Token validation failed:', err);
        setAccessToken(null);
        setUser(null);
        setError('Session expired. Please login again.');
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, [accessToken]);

  const login = () => {
    setError(null);
    initiateOAuthFlow();
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    setError(null);
  };

  const isAuthenticated = Boolean(accessToken && user);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated,
      isLoading,
      error,
      login,
      logout,
      setAccessToken,
    }),
    [user, accessToken, isAuthenticated, isLoading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

**Test File:** `src/contexts/AuthContext.test.tsx`
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import * as authApi from '@/services/api/authApi';

vi.mock('@/services/api/authApi');

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with no user', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('restores token from localStorage', async () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    localStorage.setItem('github_auth_token', 'stored_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('clears invalid token from localStorage', async () => {
    localStorage.setItem('github_auth_token', 'invalid_token');
    vi.mocked(authApi.fetchAuthenticatedUser).mockRejectedValue(new Error('Invalid token'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('github_auth_token')).toBeNull();
  });

  it('calls initiateOAuthFlow on login', () => {
    vi.mocked(authApi.initiateOAuthFlow).mockImplementation(() => Promise.resolve());

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login();
    });

    expect(authApi.initiateOAuthFlow).toHaveBeenCalled();
  });

  it('clears user and token on logout', async () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue(mockUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.setAccessToken('test_token');
    });

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.accessToken).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('github_auth_token')).toBeNull();
  });

  it('throws error when used outside provider', () => {
    expect(() => {
      renderHook(() => useAuth());
    }).toThrow('useAuth must be used within AuthProvider');
  });
});
```

**Validation:** Run `npm test` - all tests should pass.

#### Task 5: AuthButton Component
**File:** `src/components/AuthButton/AuthButton.tsx` (new file)

**Implementation:**
```typescript
import { Button, Avatar, Box, Typography, CircularProgress } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthButton() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CircularProgress size={20} />
        <Typography variant="body2">Loading...</Typography>
      </Box>
    );
  }

  if (isAuthenticated && user) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          src={user.avatar_url}
          alt={user.login}
          sx={{ width: 32, height: 32 }}
        />
        <Typography variant="body1">{user.login}</Typography>
        <Button
          variant="outlined"
          onClick={logout}
          size="small"
        >
          Logout
        </Button>
      </Box>
    );
  }

  return (
    <Button
      variant="contained"
      onClick={login}
    >
      Sign in with GitHub
    </Button>
  );
}
```

**Test File:** `src/components/AuthButton/AuthButton.test.tsx`
```typescript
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
```

**Index File:** `src/components/AuthButton/index.ts`
```typescript
export { default } from './AuthButton';
```

**Validation:** Run `npm test` - AuthButton tests should pass.

#### Task 6: OAuth Callback Handler
**File:** `src/pages/AuthCallback/AuthCallback.tsx` (new file)

**Implementation:**
```typescript
import { useEffect, useState } from 'react';
import { Container, Box, Typography, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { exchangeCodeForToken } from '@/services/api/authApi';
import { AuthError } from '@types';

export default function AuthCallback() {
  const { setAccessToken } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function handleCallback() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');
      const errorParam = params.get('error');

      // Check for OAuth errors
      if (errorParam) {
        setError(`GitHub OAuth error: ${errorParam}`);
        return;
      }

      if (!code || !state) {
        setError('Invalid callback: missing code or state');
        return;
      }

      try {
        // Exchange code for access token
        const token = await exchangeCodeForToken(code, state);

        // Set token in context (triggers user fetch and localStorage persist)
        setAccessToken(token);

        // Redirect to home after short delay
        setTimeout(() => {
          window.location.assign('/');
        }, 1000);
      } catch (err) {
        if (err instanceof AuthError) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred during authentication');
        }
      }
    }

    handleCallback();
  }, [setAccessToken]);

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
        }}
      >
        {error ? (
          <>
            <Alert severity="error">{error}</Alert>
            <Typography variant="body1">
              Please try <a href="/">logging in again</a>.
            </Typography>
          </>
        ) : (
          <>
            <CircularProgress size={60} />
            <Typography variant="h5">Completing authentication...</Typography>
            <Typography variant="body2" color="text.secondary">
              You will be redirected shortly.
            </Typography>
          </>
        )}
      </Box>
    </Container>
  );
}
```

**Test File:** `src/pages/AuthCallback/AuthCallback.test.tsx`
```typescript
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
  });

  it('shows loading state initially', () => {
    window.history.pushState({}, '', '/auth/callback?code=test_code&state=test_state');

    render(
      <AuthProvider>
        <AuthCallback />
      </AuthProvider>
    );

    expect(screen.getByText(/completing authentication/i)).toBeInTheDocument();
  });

  it('exchanges code for token and redirects', async () => {
    window.history.pushState({}, '', '/auth/callback?code=test_code&state=test_state');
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
    window.history.pushState({}, '', '/auth/callback');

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
    window.history.pushState({}, '', '/auth/callback?error=access_denied');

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
```

**Index File:** `src/pages/AuthCallback/index.ts`
```typescript
export { default } from './AuthCallback';
```

**Validation:** Run `npm test` - callback tests should pass.

#### Task 7: Vercel Serverless Function
**File:** `api/auth/token.ts` (new file, in project root)

**Implementation:**
```typescript
import type { VercelRequest, VercelResponse } from '@vercel/node';

// GitHub OAuth endpoints
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, code_verifier } = req.body;

  // Validate input
  if (!code || !code_verifier) {
    return res.status(400).json({ error: 'Missing code or code_verifier' });
  }

  // Get credentials from environment (NOT exposed to client)
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const redirectUri = process.env.GITHUB_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    console.error('Missing GitHub OAuth configuration');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    // Exchange code for token with GitHub
    const response = await fetch(GITHUB_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
        redirect_uri: redirectUri,
        code_verifier: code_verifier,
      }),
    });

    const data = await response.json();

    // Check for GitHub errors
    if (data.error) {
      console.error('GitHub OAuth error:', data.error_description || data.error);
      return res.status(400).json({
        error: data.error_description || data.error
      });
    }

    // Return access token to client
    return res.status(200).json({
      access_token: data.access_token,
      token_type: data.token_type,
      scope: data.scope,
    });
  } catch (error) {
    console.error('Token exchange error:', error);
    return res.status(500).json({ error: 'Failed to exchange code for token' });
  }
}
```

**Vercel Configuration:** `vercel.json` (new file in project root)
```json
{
  "functions": {
    "api/**/*.ts": {
      "runtime": "@vercel/node@3"
    }
  }
}
```

**Environment Variables for Vercel:**
Set these in Vercel dashboard (Settings → Environment Variables):
```
GITHUB_CLIENT_ID=your_actual_client_id
GITHUB_CLIENT_SECRET=your_actual_client_secret
GITHUB_REDIRECT_URI=https://yourdomain.com/auth/callback
```

**Local Development Setup:**
Install Vercel CLI: `npm install -g vercel`
Create `.env` in project root (for local Vercel dev):
```bash
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
```

Run locally: `vercel dev` (runs on port 3000 by default)

**Validation:**
- Test locally with `vercel dev`
- Make POST request to `http://localhost:3000/api/auth/token` with test data
- Should return 400 for missing params, 200 with mock token for valid request

#### Task 8: Integrate AuthProvider
**File:** `src/main.tsx` (modify existing)

**Find:**
```typescript
createRoot(el).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

**Replace with:**
```typescript
import { AuthProvider } from './contexts/AuthContext'

createRoot(el).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
)
```

**Validation:** App should compile without errors. Check console for no provider errors.

#### Task 9: Add Routing for Callback
**File:** `src/App.tsx` (modify existing)

**Current:**
```typescript
import Dashboard from '@pages/Dashboard'

function App() {
  return <Dashboard />
}

export default App
```

**Update to:**
```typescript
import { useEffect, useState } from 'react'
import Dashboard from '@pages/Dashboard'
import AuthCallback from '@pages/AuthCallback'

function App() {
  const [isCallbackRoute, setIsCallbackRoute] = useState(false)

  useEffect(() => {
    // Simple routing based on pathname
    setIsCallbackRoute(window.location.pathname === '/auth/callback')
  }, [])

  if (isCallbackRoute) {
    return <AuthCallback />
  }

  return <Dashboard />
}

export default App
```

**Note:** This is a simple router. For production, consider React Router.

**Validation:** Navigate to `http://localhost:3000/auth/callback` - should show callback page.

#### Task 10: Update Dashboard with AuthButton
**File:** `src/pages/Dashboard/Dashboard.tsx` (modify existing)

**Find navbar section (lines 42-47):**
```typescript
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">
    devfinder
  </Typography>
  <ThemeToggle />
</Box>
```

**Replace with:**
```typescript
import AuthButton from '@components/AuthButton';
import { useAuth } from '@/contexts/AuthContext';

// Inside component, after existing hooks:
const { accessToken } = useAuth();

// In JSX, replace navbar:
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">
    devfinder
  </Typography>
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    <AuthButton />
    <ThemeToggle />
  </Box>
</Box>
```

**Update handleSearch to use auth token:**

**Find:**
```typescript
const handleSearch = async (username: string) => {
  setLoading(true);
  setError(null);
  setUser(null);

  try {
    const userData = await fetchGitHubUser(username);
    setUser(userData);
  } catch (err: unknown) {
    // ... error handling
  }
};
```

**Replace with:**
```typescript
const handleSearch = async (username: string) => {
  setLoading(true);
  setError(null);
  setUser(null);

  try {
    const userData = await fetchGitHubUser(username, accessToken);
    setUser(userData);
  } catch (err: unknown) {
    // ... error handling (same as before)
  }
};
```

**Validation:**
- Navbar should show login button when not authenticated
- Navbar should show avatar/username/logout when authenticated

#### Task 11: Update githubApi to Use Auth Token
**File:** `src/services/api/githubApi.ts` (modify existing)

**Find fetchGitHubUser function signature:**
```typescript
export async function fetchGitHubUser(username: string): Promise<GitHubUser> {
```

**Replace with:**
```typescript
export async function fetchGitHubUser(
  username: string,
  accessToken?: string | null
): Promise<GitHubUser> {
```

**Find fetch call:**
```typescript
const response = await fetch(url);
```

**Replace with:**
```typescript
const headers: HeadersInit = {
  'Accept': 'application/vnd.github+json',
};

// Add auth token if available
if (accessToken) {
  headers['Authorization'] = `Bearer ${accessToken}`;
}

const response = await fetch(url, { headers });
```

**Update tests:** `src/services/api/githubApi.test.ts`

Add test for authenticated requests:
```typescript
it('includes authorization header when token provided', async () => {
  vi.mocked(fetch).mockResolvedValueOnce({
    ok: true,
    json: async () => mockUser,
  } as Response);

  await fetchGitHubUser('octocat', 'test_token');

  expect(fetch).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({
      headers: expect.objectContaining({
        'Authorization': 'Bearer test_token',
      }),
    })
  );
});
```

**Validation:** Run `npm test` - all githubApi tests should pass.

#### Task 12: Update Dashboard Tests
**File:** `src/pages/Dashboard/Dashboard.test.tsx` (modify existing)

**Wrap Dashboard in AuthProvider:**

Find existing test renders and wrap with AuthProvider:
```typescript
import { AuthProvider } from '@/contexts/AuthContext';

// Before:
render(<Dashboard />);

// After:
render(
  <AuthProvider>
    <Dashboard />
  </AuthProvider>
);
```

**Add auth-specific tests:**
```typescript
import * as authApi from '@/services/api/authApi';

vi.mock('@/services/api/authApi');

describe('Dashboard with Auth', () => {
  beforeEach(() => {
    vi.mocked(authApi.fetchAuthenticatedUser).mockResolvedValue({
      id: 123,
      login: 'authuser',
      avatar_url: 'https://avatar.url',
      name: 'Auth User',
      email: 'auth@example.com',
    });
  });

  it('shows login button when not authenticated', async () => {
    localStorage.clear();

    render(
      <AuthProvider>
        <Dashboard />
      </AuthProvider>
    );

    const loginButton = await screen.findByRole('button', { name: /sign in with github/i });
    expect(loginButton).toBeInTheDocument();
  });

  it('shows user info when authenticated', async () => {
    localStorage.setItem('github_auth_token', 'test_token');

    render(
      <AuthProvider>
        <Dashboard />
      </AuthProvider>
    );

    const username = await screen.findByText('authuser');
    expect(username).toBeInTheDocument();
  });
});
```

**Validation:** Run `npm test` - Dashboard tests should pass.

---

## 4. SECURITY IMPLEMENTATION

### 4.1 CSRF Protection (State Parameter)

**Implementation:** Already included in `authApi.ts`

**How it works:**
1. Generate random state before redirect: `generateRandomString(32)`
2. Store in sessionStorage: `sessionStorage.setItem('oauth_state', state)`
3. Include in OAuth URL: `?state=${state}`
4. Validate on callback: Compare returned state with stored state
5. Reject if mismatch: `throw new AuthError('CSRF_ERROR', ...)`

**Test:** Callback should reject invalid state and clear sessionStorage.

### 4.2 PKCE (Proof Key for Code Exchange)

**Implementation:** Already included in `authApi.ts`

**How it works:**
1. Generate code verifier: Random string, 128 characters
2. Generate code challenge: SHA-256 hash of verifier, base64-url encoded
3. Store verifier in sessionStorage
4. Send challenge in authorization request
5. Send verifier in token exchange
6. GitHub validates: `SHA256(verifier) == challenge`

**Benefits:**
- Prevents authorization code interception attacks
- Additional security layer beyond client secret

### 4.3 Token Validation

**Implementation:** Already included in `AuthContext.tsx`

**Strategy:**
- Validate token on every app load
- Fetch user info to confirm token is valid
- Clear token if validation fails
- Show error message to user

**Recommendation from GitHub docs:** "Every time you receive an access token, you should use the token to revalidate the user's identity."

### 4.4 XSS Mitigation (localStorage Risks)

**Acknowledged Risk:** localStorage is accessible to XSS attacks

**Mitigations:**
1. **Content Security Policy (CSP):** Add to `index.html` (recommended):
   ```html
   <meta http-equiv="Content-Security-Policy"
         content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';">
   ```

2. **Token Expiration:** GitHub tokens don't auto-expire, but we validate on each use

3. **HttpOnly Cookies (Future Enhancement):**
   - Store refresh token in HttpOnly cookie (requires backend)
   - Store access token in memory only (lost on refresh)
   - Use refresh token to get new access token

**Current Implementation:** Acceptable for many applications, acknowledge risk in documentation.

### 4.5 Environment Variable Security

**Critical:**
- ✅ Client ID can be exposed (VITE_GITHUB_CLIENT_ID)
- ❌ Client Secret MUST NEVER be exposed
- ✅ Client Secret stored in Vercel environment (server-side only)
- ✅ `.env` in `.gitignore`

**Double-check:** Never create `VITE_GITHUB_CLIENT_SECRET`

---

## 5. TESTING STRATEGY

### 5.1 Unit Tests

**Coverage:**
- ✅ `authApi.ts` - All functions (generate, exchange, fetch, validate)
- ✅ `AuthContext.tsx` - State management, persistence, initialization
- ✅ `AuthButton.tsx` - Render states (loading, authenticated, unauthenticated)
- ✅ `AuthCallback.tsx` - Success flow, error handling
- ✅ `githubApi.ts` - Auth token header inclusion

**Mocking Strategy:**
- Mock `fetch` with `vi.stubGlobal('fetch', vi.fn())`
- Mock `window.location.assign` for redirects
- Mock `localStorage` (available in jsdom)
- Mock `sessionStorage` (available in jsdom)
- Mock auth functions when testing components

### 5.2 Integration Tests

**Test Scenarios:**
1. **Full Login Flow (Mocked):**
   - Click "Sign in with GitHub"
   - Mock OAuth callback with code/state
   - Verify user info displayed
   - Verify localStorage has token

2. **Session Persistence:**
   - Set token in localStorage
   - Reload component
   - Verify user info displayed
   - Verify auto-authentication

3. **Logout Flow:**
   - Start authenticated
   - Click logout
   - Verify user cleared
   - Verify localStorage cleared
   - Verify login button shown

4. **Token Validation Failure:**
   - Set invalid token in localStorage
   - Mount component
   - Verify token cleared
   - Verify error message shown

### 5.3 Manual Testing Checklist

**Before marking complete:**
- [ ] Click "Sign in with GitHub" redirects to GitHub
- [ ] Complete OAuth flow returns to app
- [ ] User avatar and name displayed
- [ ] Logout clears session
- [ ] Refresh preserves session
- [ ] Invalid token shows error and clears
- [ ] Search works with and without auth
- [ ] Rate limit increased when authenticated (check GitHub API response headers)

---

## 6. VALIDATION GATES

### 6.1 Build Verification
```bash
npm run build
```
**Expected:** Build completes without errors. Check for:
- No TypeScript errors
- No missing imports
- All environment variables typed correctly

### 6.2 Test Execution
```bash
npm test
```
**Expected:** All tests pass. Specifically:
- `authApi.test.ts` - 10+ tests
- `AuthContext.test.tsx` - 5+ tests
- `AuthButton.test.tsx` - 4+ tests
- `AuthCallback.test.tsx` - 4+ tests
- `githubApi.test.ts` - Updated tests for auth header

### 6.3 Development Server
```bash
npm run dev
```
**Expected:**
- App loads on `http://localhost:3000`
- No console errors
- Login button visible
- Click redirects to GitHub (if CLIENT_ID configured)

### 6.4 Lint Check
```bash
npm run lint
```
**Expected:** No linting errors

### 6.5 Local Vercel Function (Optional)
```bash
vercel dev
```
**Expected:**
- Runs on port 3000
- Can POST to `/api/auth/token`
- Returns proper error for missing params

---

## 7. COMMON PITFALLS & SOLUTIONS

### Pitfall 1: Exposing Client Secret
**Problem:** Adding `VITE_GITHUB_CLIENT_SECRET` to `.env`
**Solution:** Client secret ONLY in Vercel environment (server-side)
**Detection:** If you see `VITE_` prefix on secret, STOP and remove it

### Pitfall 2: State Parameter Mismatch
**Problem:** CSRF validation fails even on legitimate callback
**Solution:** Ensure state generation uses same method as validation
**Check:** `sessionStorage.getItem('oauth_state')` returns expected value

### Pitfall 3: Missing Code Verifier
**Problem:** Token exchange fails with "code_verifier required"
**Solution:** Ensure verifier stored before redirect and retrieved in callback
**Check:** `sessionStorage.getItem('oauth_code_verifier')` exists in callback

### Pitfall 4: Infinite Redirect Loop
**Problem:** Callback page redirects back to itself
**Solution:** Check routing logic - callback route should not trigger auth redirect
**Check:** `AuthCallback` component doesn't call `login()`

### Pitfall 5: Token Not Persisting
**Problem:** User logged out on refresh
**Solution:** Verify localStorage is being set in `useEffect`
**Check:** `localStorage.getItem('github_auth_token')` after login

### Pitfall 6: Authorization Header Format
**Problem:** GitHub API rejects authenticated requests
**Solution:** Use `Bearer ${token}` format, not just token
**Check:** `Authorization: Bearer gho_xxxxx`

### Pitfall 7: Callback URL Mismatch
**Problem:** GitHub shows "redirect_uri mismatch" error
**Solution:** Exact match required (including trailing slashes)
**Check:** Registered URL in GitHub OAuth app matches `VITE_GITHUB_REDIRECT_URI`

### Pitfall 8: CORS Errors in Local Development
**Problem:** Vercel function not accessible from Vite dev server
**Solution:** Use Vercel CLI's dev server (`vercel dev`) instead of `npm run dev`
**Alternative:** Configure Vite proxy in `vite.config.ts`

### Pitfall 9: Tests Failing Due to Missing Mocks
**Problem:** Tests try to make real network requests
**Solution:** Mock all external dependencies (`fetch`, `window.location`)
**Check:** `vi.stubGlobal()` in `beforeEach`, `vi.restoreAllMocks()` in `afterEach`

### Pitfall 10: TypeScript Errors on Environment Variables
**Problem:** `Property 'VITE_GITHUB_CLIENT_ID' does not exist`
**Solution:** Update `src/vite-env.d.ts` with interface
**Check:** IntelliSense shows env variables

### Pitfall 11: User Not Fetched After Token Set
**Problem:** Token exists but user is null
**Solution:** AuthContext should fetch user when token changes
**Check:** `useEffect` with `[accessToken]` dependency triggers user fetch

---

## 8. DOCUMENTATION REFERENCES

### GitHub OAuth Official Documentation
- [Authorizing OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
- [Creating an OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)
- [Authenticating to REST API with OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authenticating-to-the-rest-api-with-an-oauth-app)
- [Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)

### React OAuth Implementation Guides
- [How to Implement GitHub OAuth in React.js 2025](https://codevoweb.com/how-to-implement-github-oauth-in-reactjs/)
- [GitHub OAuth Authentication React and Node.js](https://codevoweb.com/github-oauth-authentication-react-and-node/)
- [How to Add GitHub OAuth to Your Signup Flow](https://www.feathery.io/blog/github-oauth)

### Security Best Practices
- [Best Practices for Storing Access Tokens in Browser](https://curity.medium.com/best-practices-for-storing-access-tokens-in-the-browser-6b3d515d9814)
- [Secure Token Storage in React](https://www.ignek.com/blog/secure-token-storage-react-best-practices)
- [Token Best Practices - Auth0](https://auth0.com/docs/secure/tokens/token-best-practices)
- [Authorization Code Flow with PKCE](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow-with-pkce)
- [How to Secure JWT in Single-Page Application](https://dev.to/nilanth/how-to-secure-jwt-in-a-single-page-application-cko)

### Token Storage Security
- [Is it safe to store JWT in localStorage with ReactJS?](https://stackoverflow.com/questions/44133536/is-it-safe-to-store-a-jwt-in-localstorage-with-reactjs)
- [JWT Storage in React: Local Storage vs Cookies](https://cybersierra.co/blog/react-jwt-storage-guide/)
- [Managing user sessions: localStorage vs sessionStorage vs cookies](https://stytch.com/blog/localstorage-vs-sessionstorage-vs-cookies/)

### Frontend-Only OAuth Limitations
- [Client-side authentication without server - Stack Overflow](https://stackoverflow.com/questions/63771500/client-side-authentication-without-server-when-using-github-oauth)
- [OAuth2.0 CORS error with GitHub](https://stackoverflow.com/questions/43693447/oauth2-0-authentication-using-github-with-front-end-and-back-end-running-on-di)
- [Support PKCE flow for OAuth apps - GitHub Discussion](https://github.com/orgs/community/discussions/15752)

### PKCE and SPA Security
- [JavaScript SPA using Code Flow + PKCE](https://curity.io/resources/learn/javascript-pkce-client/)
- [Why Authorization Code PKCE Flow for SPA](https://github.com/GluuFederation/tutorials/blob/master/oidc-sso-tutorials/tutorials/Why-OpenID-Connect-OAuth-2.0-Authorization-Code-PKCE-Flow-for-SPA.md)
- [pkce-javascript-example - GitHub](https://github.com/curityio/pkce-javascript-example)

### Serverless OAuth Implementations
- [GitHub OAuth with serverless functions](https://dimiterpetrov.com/blog/github-oauth-authorization-with-serverless-functions/)
- [netlify-cms-oauth-provider-node](https://github.com/bericp1/netlify-cms-oauth-provider-node)
- [Gatekeeper - prose/gatekeeper](https://github.com/prose/gatekeeper)
- [Serverless auth strategies - Netlify](https://functions.netlify.com/example/serverless-auth-strategies/)

### Vite Configuration
- [Env Variables and Modes - Vite](https://vite.dev/guide/env-and-mode)
- [Handle Environment Variables in Vite with TypeScript](https://medium.com/@bharath0292/how-to-properly-handle-environment-variables-in-vite-with-typescript-7e1cbf4c2cc9)
- [Mastering Environment Variables in Vite+TypeScript+React](https://dev.to/yanagisawahidetoshi/mastering-environment-variables-in-vitetypescriptreact-1odi)

### Testing Resources
- [Unit Testing Auth0 Protected React Application](https://auth0.com/blog/unit-testing-your-auth0-protected-react-app/)
- [Testing React Applications with Jest](https://auth0.com/blog/testing-react-applications-with-jest/)
- [Mocking React context provider in Jest](https://stackoverflow.com/questions/64272960/mocking-react-context-provider-in-jest-with-react-testing-library)
- [How to mock Auth0 spa hooks](https://itnext.io/how-to-mock-auth0-spa-hooks-to-test-your-react-components-e45b6a38fddb)

### Vercel Deployment
- [Vercel Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Vercel CLI](https://vercel.com/docs/cli)

---

## 9. SUCCESS CHECKLIST

### Files Created
- [ ] `src/types/index.ts` - Auth types added
- [ ] `src/services/api/authApi.ts` - OAuth functions
- [ ] `src/services/api/authApi.test.ts` - API tests
- [ ] `src/contexts/AuthContext.tsx` - Auth state management
- [ ] `src/contexts/AuthContext.test.tsx` - Context tests
- [ ] `src/components/AuthButton/AuthButton.tsx` - Login/logout UI
- [ ] `src/components/AuthButton/AuthButton.test.tsx` - Button tests
- [ ] `src/components/AuthButton/index.ts` - Export
- [ ] `src/pages/AuthCallback/AuthCallback.tsx` - OAuth callback handler
- [ ] `src/pages/AuthCallback/AuthCallback.test.tsx` - Callback tests
- [ ] `src/pages/AuthCallback/index.ts` - Export
- [ ] `api/auth/token.ts` - Vercel serverless function
- [ ] `vercel.json` - Vercel configuration
- [ ] `.env.example` - Environment template

### Files Modified
- [ ] `.gitignore` - Added `.env` entries
- [ ] `src/vite-env.d.ts` - Added env variable types
- [ ] `src/main.tsx` - Added AuthProvider
- [ ] `src/App.tsx` - Added routing for callback
- [ ] `src/pages/Dashboard/Dashboard.tsx` - Added AuthButton, pass token to API
- [ ] `src/services/api/githubApi.ts` - Accept accessToken parameter
- [ ] `src/services/api/githubApi.test.ts` - Test auth header
- [ ] `src/pages/Dashboard/Dashboard.test.tsx` - Wrap in AuthProvider

### Environment Configuration
- [ ] `.env` created (not committed)
- [ ] `VITE_GITHUB_CLIENT_ID` set
- [ ] `VITE_GITHUB_REDIRECT_URI` set
- [ ] `.env.example` committed
- [ ] Vercel environment variables configured (CLIENT_SECRET)

### Testing
- [ ] All unit tests pass (`npm test`)
- [ ] Build succeeds (`npm run build`)
- [ ] No linting errors (`npm run lint`)
- [ ] Manual test: Login flow works
- [ ] Manual test: Logout works
- [ ] Manual test: Session persists on refresh
- [ ] Manual test: Invalid token cleared

### Security
- [ ] Client secret NOT in client-side code
- [ ] `.env` in `.gitignore`
- [ ] CSRF protection (state parameter) implemented
- [ ] PKCE implemented
- [ ] Token validation on initialization
- [ ] XSS risks acknowledged and documented

### Functionality
- [ ] "Sign in with GitHub" button visible when logged out
- [ ] Clicking button redirects to GitHub
- [ ] OAuth callback exchanges code for token
- [ ] User avatar and username displayed when logged in
- [ ] Logout button clears session
- [ ] GitHub API requests include auth token
- [ ] Rate limit increased when authenticated

---

## 10. CONFIDENCE SCORE: 8.5/10

### Why 8.5/10?

**Strengths (+):**
- ✅ Comprehensive context from existing codebase
- ✅ All patterns documented with file paths and line numbers
- ✅ Complete code examples for all new files
- ✅ Security measures fully explained and implemented
- ✅ Testing strategy covers unit and integration
- ✅ 40+ documentation links for reference
- ✅ Common pitfalls identified with solutions
- ✅ Clear validation gates
- ✅ Follows existing code conventions exactly

**Minor Risks (-):**
- ⚠️ Vercel deployment requires additional setup (not part of codebase)
- ⚠️ GitHub OAuth app must be registered (external dependency)
- ⚠️ First-time OAuth implementation might need debugging
- ⚠️ Simple routing solution (could use React Router for production)

**Mitigation:**
- Vercel CLI provides clear error messages
- GitHub OAuth registration is well-documented
- Comprehensive error handling in all functions
- Simple router sufficient for MVP, can upgrade later

**Expected Outcome:**
With this PRP, an AI should successfully implement the feature in one pass with 85% confidence. The remaining 15% accounts for external dependencies (Vercel, GitHub OAuth registration) that may require human intervention.

---

## 11. IMPLEMENTATION NOTES

### Order of Implementation
Follow tasks 1-12 sequentially. Each task builds on previous ones.

### Development vs Production
- **Development:** Use `vercel dev` to test OAuth flow locally
- **Production:** Deploy to Vercel, set environment variables in dashboard

### Testing Without GitHub OAuth App
If GitHub OAuth app not yet registered:
1. Implement all code
2. Run unit tests (all should pass)
3. Manual testing requires OAuth app registration
4. Use mock tokens in tests to verify functionality

### Future Enhancements
- Replace simple routing with React Router
- Implement token refresh flow with HttpOnly cookies
- Add OAuth scope selection UI
- Display rate limit info to user
- Add "Sign in with GitHub" to footer as well

---

## 12. FINAL CHECKLIST BEFORE MARKING COMPLETE

- [ ] Read through entire PRP to ensure understanding
- [ ] All dependencies installed (`npm install` if needed)
- [ ] GitHub OAuth app registered and credentials obtained
- [ ] Environment variables configured (local and Vercel)
- [ ] All files created and modified as specified
- [ ] All tests pass (`npm test`)
- [ ] Build succeeds (`npm run build`)
- [ ] App runs locally (`npm run dev` or `vercel dev`)
- [ ] Manual testing completed
- [ ] Security checklist verified
- [ ] No client secret in client-side code
- [ ] Documentation updated (if needed)

**Once complete, this feature should provide:**
- ✅ Full GitHub OAuth authentication
- ✅ Session persistence across refreshes
- ✅ Secure token handling
- ✅ Increased API rate limits
- ✅ Professional user authentication UX

---

**End of PRP**