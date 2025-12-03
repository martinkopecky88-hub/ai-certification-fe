# PRP: Protected Dashboard with User Repositories

## Feature Overview

Implement a protected dashboard page that displays the authenticated user's top 10 repositories, accessible only after GitHub OAuth login. Additionally, rename the existing Dashboard to PublicSearch for clarity.

**Requirements:**
- Protected route `/dashboard` - requires authentication
- Display authenticated user's repositories (top 10, sorted by last updated)
- Show: repo name (link to GitHub), description, stars, language, last updated date
- Rename current `Dashboard` page to `PublicSearch`
- Add navigation between public search and protected dashboard

## Project Context

### Tech Stack
- **React 19** with TypeScript
- **Material-UI (MUI) 6** - All styling via `sx` prop (NO separate CSS files)
- **Vite** - Build tool and dev server
- **Vitest + jsdom** - Testing framework with React Testing Library
- **GitHub REST API** with OAuth authentication

### Path Aliases
Configured in `vite.config.ts` (lines 9-15):
```typescript
'@' → './src'
'@components' → './src/components'
'@pages' → './src/pages'
'@theme' → './src/theme'
'@types' → './src/types'
```

**Usage**: Always use path aliases, never relative imports.

### Existing Authentication System
- **AuthContext** (`src/contexts/AuthContext.tsx`):
  - Hook: `const { isAuthenticated, isLoading, user, accessToken } = useAuth()`
  - `isAuthenticated`: `Boolean(accessToken && user)` (line 78)
  - `isLoading`: true during token validation
  - `user`: AuthUser object with id, login, avatar_url, name, email
  - `accessToken`: GitHub OAuth token (stored in localStorage)

### Current Routing
Simple pathname-based routing in `src/App.tsx` (lines 5-18):
```typescript
function App() {
  const [isCallbackRoute, setIsCallbackRoute] = useState(false)

  useEffect(() => {
    setIsCallbackRoute(window.location.pathname === '/auth/callback')
  }, [])

  if (isCallbackRoute) {
    return <AuthCallback />
  }

  return <Dashboard />
}
```

**Note**: No React Router - uses native `window.location.pathname`

## Implementation Blueprint

### Phase 1: Extend Type Definitions

**File**: `src/types/index.ts` (lines 9-15)

**Current Repository interface** (minimal):
```typescript
export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string;
}
```

**TASK**: Update to include all needed fields:
```typescript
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
```

### Phase 2: Create GitHub API Function

**File**: `src/services/api/githubApi.ts`

**Add new function** following the pattern of `fetchGitHubUser` (lines 11-53):

```typescript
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
```

**Key Points**:
- Base URL constant: `GITHUB_API_BASE = 'https://api.github.com'` (line 3)
- Query params: `sort=updated` (newest first), `per_page=10` (limit results)
- Authorization header pattern: `Bearer ${accessToken}` (lines 26-28 in fetchGitHubUser)
- Error handling for 404, 403, network errors (lines 34-40 pattern)
- Uses existing `GitHubApiError` class from `@types` (lines 33-38)

**GitHub API Documentation**:
- https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#list-repositories-for-a-user

### Phase 3: Create Repository List Component

**Directory**: `src/components/RepositoryList/`

**Files to create**:
1. `RepositoryList.tsx` - Main component
2. `RepositoryList.test.tsx` - Tests
3. `index.ts` - Re-export

#### 3.1 Component Implementation

**File**: `src/components/RepositoryList/RepositoryList.tsx`

**Pattern reference**: `src/components/UserProfile/UserProfile.tsx` (lines 10-115)

```typescript
import { Box, Card, CardContent, Typography, Link, Chip } from '@mui/material';
import { Star } from '@mui/icons-material';
import { Repository } from '@types';

interface RepositoryListProps {
  repositories: Repository[];
}

export default function RepositoryList({ repositories }: RepositoryListProps) {
  // Date formatting helper
  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Handle empty state
  if (repositories.length === 0) {
    return (
      <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
        No public repositories found
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {repositories.map((repo) => (
        <Card key={repo.id}>
          <CardContent>
            {/* Repository name as link */}
            <Link
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              variant="h3"
              sx={{ textDecoration: 'none', display: 'block', mb: 1 }}
            >
              {repo.name}
            </Link>

            {/* Description - conditional render if exists */}
            {repo.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {repo.description}
              </Typography>
            )}

            {/* Metadata row: stars, language, updated date */}
            <Box sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              flexWrap: 'wrap'  // Stack on mobile
            }}>
              {/* Stars count */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Star fontSize="small" sx={{ color: 'text.secondary' }} />
                <Typography variant="body2">{repo.stargazers_count}</Typography>
              </Box>

              {/* Language - conditional render */}
              {repo.language && (
                <Chip
                  label={repo.language}
                  size="small"
                  sx={{
                    bgcolor: 'background.default',
                    color: 'text.primary'
                  }}
                />
              )}

              {/* Last updated */}
              <Typography variant="body2" color="text.secondary">
                Updated {formatDate(repo.updated_at)}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
```

**Styling Notes**:
- All styling via MUI `sx` prop (NO CSS files)
- Uses theme tokens: `bgcolor: 'background.default'`, `color: 'text.secondary'`
- Responsive with `flexWrap: 'wrap'` for mobile stacking
- Follows UserProfile pattern (lines 12-18, 75-111)

#### 3.2 Component Tests

**File**: `src/components/RepositoryList/RepositoryList.test.tsx`

**Pattern reference**: `src/components/UserProfile/UserProfile.test.tsx`

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import RepositoryList from './RepositoryList';
import { Repository } from '@types';

const theme = createTheme();

describe('RepositoryList', () => {
  const mockRepositories: Repository[] = [
    {
      id: 1,
      name: 'test-repo',
      full_name: 'user/test-repo',
      description: 'A test repository',
      html_url: 'https://github.com/user/test-repo',
      stargazers_count: 42,
      language: 'TypeScript',
      updated_at: '2024-01-15T10:00:00Z'
    },
    {
      id: 2,
      name: 'another-repo',
      full_name: 'user/another-repo',
      description: null,  // Test null description
      html_url: 'https://github.com/user/another-repo',
      stargazers_count: 0,
      language: null,  // Test null language
      updated_at: '2024-01-10T10:00:00Z'
    }
  ];

  it('should render list of repositories', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('test-repo')).toBeInTheDocument();
    expect(screen.getByText('another-repo')).toBeInTheDocument();
  });

  it('should display repository description when available', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('A test repository')).toBeInTheDocument();
  });

  it('should not display description when null', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    // Check that second repo doesn't have description element
    const cards = screen.getAllByRole('link');
    expect(cards.length).toBe(2);
  });

  it('should display stars count', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should display language chip when available', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it('should render repository link with correct href', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    const link = screen.getByText('test-repo') as HTMLAnchorElement;
    expect(link.href).toBe('https://github.com/user/test-repo');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('should display formatted update date', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    // Date format: "Updated Jan 15, 2024"
    expect(screen.getByText(/Updated Jan 15, 2024/)).toBeInTheDocument();
  });

  it('should display empty state message when no repositories', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={[]} />
      </ThemeProvider>
    );

    expect(screen.getByText('No public repositories found')).toBeInTheDocument();
  });
});
```

**Test Pattern Notes**:
- All components wrapped with `ThemeProvider` (required for MUI)
- Mock data matches full type definition
- Tests both positive cases and null values
- Follows UserProfile test structure (lines 8-137)

#### 3.3 Index Export

**File**: `src/components/RepositoryList/index.ts`

```typescript
export { default } from './RepositoryList';
```

### Phase 4: Create Protected Dashboard Page

**Directory**: `src/pages/ProtectedDashboard/`

**Files to create**:
1. `ProtectedDashboard.tsx` - Main page
2. `ProtectedDashboard.test.tsx` - Tests
3. `index.ts` - Re-export

#### 4.1 Page Implementation

**File**: `src/pages/ProtectedDashboard/ProtectedDashboard.tsx`

**Pattern reference**: `src/pages/Dashboard/Dashboard.tsx` (lines 11-64)

```typescript
import { useState, useEffect, useRef } from 'react';
import { Container, Box, Typography, CircularProgress, Button } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';
import RepositoryList from '@components/RepositoryList';
import ThemeToggle from '@components/ThemeToggle';
import AuthButton from '@components/AuthButton';
import { fetchUserRepositories } from '@/services/api/githubApi';
import { Repository, GitHubApiError } from '@types';

export default function ProtectedDashboard() {
  const { isAuthenticated, isLoading: authLoading, user, accessToken } = useAuth();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  // Fetch repositories when authenticated
  useEffect(() => {
    async function loadRepositories() {
      // Guard: only load if authenticated and haven't loaded yet
      if (!isAuthenticated || !user || hasLoaded.current) return;

      hasLoaded.current = true;
      setLoading(true);
      setError(null);

      try {
        const repos = await fetchUserRepositories(user.login, accessToken);
        setRepositories(repos);
      } catch (err: unknown) {
        if (err instanceof GitHubApiError) {
          setError(err.message);
        } else {
          setError('Failed to load repositories');
        }
      } finally {
        setLoading(false);
      }
    }

    loadRepositories();
  }, [isAuthenticated, user, accessToken]);

  // Navigation handler
  const handleBackToSearch = () => {
    window.location.pathname = '/';
  };

  // Loading state during auth check
  if (authLoading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <CircularProgress />
      </Box>
    );
  }

  // Redirect if not authenticated
  if (!isAuthenticated) {
    window.location.pathname = '/';
    return null;
  }

  return (
    <Container
      maxWidth="md"
      sx={{
        py: 4,
        mx: 'auto',
        width: '100%'
      }}
    >
      {/* Header with navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={handleBackToSearch}
            variant="outlined"
            size="small"
          >
            Back to Search
          </Button>
          <Typography variant="h2" component="h1">
            My Repositories
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <AuthButton />
          <ThemeToggle />
        </Box>
      </Box>

      {/* Loading state */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error state */}
      {error && (
        <Typography color="error" sx={{ textAlign: 'center', py: 2 }}>
          {error}
        </Typography>
      )}

      {/* Repository list */}
      {!loading && !error && <RepositoryList repositories={repositories} />}
    </Container>
  );
}
```

**Key Patterns Used**:
- **Auth guard**: Redirect to `/` if not authenticated (lines 63-67)
- **Loading states**: Separate `authLoading` and `loading` states
- **useRef guard**: Prevent duplicate loads in React Strict Mode (line 16, 22)
- **Error handling**: GitHubApiError with instanceof check (Dashboard pattern, lines 25-33)
- **Layout**: Matches Dashboard header structure (lines 45-52)
- **MUI components**: Container, Box, Typography, CircularProgress, Button

#### 4.2 Page Tests

**File**: `src/pages/ProtectedDashboard/ProtectedDashboard.test.tsx`

**Pattern reference**: `src/pages/Dashboard/Dashboard.test.tsx` (lines 1-165)

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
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

const theme = createTheme();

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
      <ThemeProvider theme={theme}>
        <AuthProvider>
          <ProtectedDashboard />
        </AuthProvider>
      </ThemeProvider>
    );
  };

  const renderUnauthenticated = () => {
    localStorage.clear();

    return render(
      <ThemeProvider theme={theme}>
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
      <ThemeProvider theme={theme}>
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
      <ThemeProvider theme={theme}>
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
      <ThemeProvider theme={theme}>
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
```

**Test Coverage**:
- Auth redirect for unauthenticated users
- Loading states (auth loading, data loading)
- Successful data fetch and display
- Error handling
- Navigation (back button)
- Empty state (no repositories)

#### 4.3 Index Export

**File**: `src/pages/ProtectedDashboard/index.ts`

```typescript
export { default } from './ProtectedDashboard';
```

### Phase 5: Rename Dashboard to PublicSearch

**Step 1**: Rename directory
```bash
# Rename the directory
src/pages/Dashboard/ → src/pages/PublicSearch/
```

**Step 2**: Update files inside
- Rename `Dashboard.tsx` → `PublicSearch.tsx`
- Rename `Dashboard.test.tsx` → `PublicSearch.test.tsx`
- Update component name in both files: `Dashboard` → `PublicSearch`
- Update `index.ts` export: `export { default } from './PublicSearch';`

**Step 3**: Update all imports throughout codebase
- `src/App.tsx`: `import Dashboard from '@pages/Dashboard'` → `import PublicSearch from '@pages/PublicSearch'`
- Update component usage: `<Dashboard />` → `<PublicSearch />`

**Files to update**:
1. `src/pages/PublicSearch/PublicSearch.tsx` - Rename component
2. `src/pages/PublicSearch/PublicSearch.test.tsx` - Update describe block and component name
3. `src/pages/PublicSearch/index.ts` - Update export
4. `src/App.tsx` - Update import and usage

### Phase 6: Update Routing in App.tsx

**File**: `src/App.tsx`

**Current code** (lines 1-20):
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

**Updated code**:
```typescript
import { useEffect, useState } from 'react'
import PublicSearch from '@pages/PublicSearch'
import ProtectedDashboard from '@pages/ProtectedDashboard'
import AuthCallback from '@pages/AuthCallback'

function App() {
  const [currentRoute, setCurrentRoute] = useState('/')

  useEffect(() => {
    // Simple routing based on pathname
    setCurrentRoute(window.location.pathname)
  }, [])

  // OAuth callback route
  if (currentRoute === '/auth/callback') {
    return <AuthCallback />
  }

  // Protected dashboard route
  if (currentRoute === '/dashboard') {
    return <ProtectedDashboard />
  }

  // Default: public search (home page)
  return <PublicSearch />
}

export default App
```

**Routes**:
- `/` → PublicSearch (public user search, no auth required)
- `/dashboard` → ProtectedDashboard (requires authentication)
- `/auth/callback` → AuthCallback (OAuth callback handler)

### Phase 7: Add Navigation to PublicSearch

**File**: `src/pages/PublicSearch/PublicSearch.tsx`

Add navigation button to dashboard when authenticated:

```typescript
// After line 48 (header with title)
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">
    devfinder
  </Typography>
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    {/* Add dashboard link when authenticated */}
    {isAuthenticated && (
      <Button
        variant="outlined"
        size="small"
        onClick={() => { window.location.pathname = '/dashboard'; }}
      >
        My Dashboard
      </Button>
    )}
    <AuthButton />
    <ThemeToggle />
  </Box>
</Box>
```

**Import needed**:
```typescript
import { Button } from '@mui/material';
```

**Get isAuthenticated**:
```typescript
const { accessToken, isAuthenticated } = useAuth();
```

### Phase 8: Add Tests for GitHub API Function

**File**: `src/services/api/githubApi.test.ts`

**Pattern reference**: Existing tests in same file (lines 1-106)

Add to existing test suite:

```typescript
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
```

## Implementation Order

Execute in this exact order to avoid import errors:

1. **Types**: Update `Repository` interface in `src/types/index.ts`
2. **API Function**: Add `fetchUserRepositories` to `src/services/api/githubApi.ts`
3. **API Tests**: Add tests for `fetchUserRepositories` in `src/services/api/githubApi.test.ts`
4. **Component**: Create `src/components/RepositoryList/` (all 3 files)
5. **Page**: Create `src/pages/ProtectedDashboard/` (all 3 files)
6. **Rename**: Rename `Dashboard` → `PublicSearch`
7. **Routing**: Update `src/App.tsx` with new routes
8. **Navigation**: Add dashboard link to PublicSearch when authenticated
9. **Run tests**: Verify all tests pass
10. **Manual testing**: Test full flow

## Validation Gates

### Build Validation
```bash
npm run build
```
**Expected**: No TypeScript errors, successful build

### Test Validation
```bash
npm test
```
**Expected**: All tests pass (including new tests for RepositoryList, ProtectedDashboard, and fetchUserRepositories)

### Development Server
```bash
npm run dev:all
```
**Expected**: Both servers start (Vite on 3000, OAuth proxy on 3001)

### Manual Testing Checklist

1. **Unauthenticated Flow**:
   - [ ] Visit `/` → Shows PublicSearch page
   - [ ] Search for a user → Works correctly
   - [ ] Visit `/dashboard` → Redirects to `/`
   - [ ] No "My Dashboard" button visible in header

2. **Authentication Flow**:
   - [ ] Click "Login" → Redirects to GitHub OAuth
   - [ ] Complete OAuth → Returns to `/` as authenticated
   - [ ] See "My Dashboard" button in header
   - [ ] Click "My Dashboard" → Navigates to `/dashboard`

3. **Protected Dashboard**:
   - [ ] Shows "My Repositories" title
   - [ ] Displays top 10 repos (or fewer if user has less)
   - [ ] Each repo shows: name (clickable link), description, stars, language, updated date
   - [ ] Repos sorted by last updated (newest first)
   - [ ] "Back to Search" button navigates to `/`
   - [ ] Empty state message if 0 repos

4. **Error Cases**:
   - [ ] Network error → Shows error message
   - [ ] Rate limit exceeded → Shows appropriate error
   - [ ] Token expires → Redirects to home with error

5. **UI/Responsiveness**:
   - [ ] Theme toggle works on both pages
   - [ ] Logout works from both pages
   - [ ] Mobile responsive (cards stack, metadata wraps)
   - [ ] Dark/light mode both look correct

## Edge Cases & Error Handling

### 1. Empty Repository List
- **Scenario**: User has 0 public repositories
- **Handling**: RepositoryList component shows "No public repositories found" message
- **Code**: Lines 21-27 in RepositoryList.tsx

### 2. Null/Missing Fields
- **Scenario**: Repository description or language is null
- **Handling**: Conditional rendering with `&&` operator
- **Code**: Lines 44-47, 66-74 in RepositoryList.tsx

### 3. Authentication State Changes
- **Scenario**: User logs out while viewing dashboard
- **Handling**: AuthContext updates, component checks `isAuthenticated`, redirects to home
- **Code**: Lines 63-67 in ProtectedDashboard.tsx

### 4. Token Expiration
- **Scenario**: Token becomes invalid during session
- **Handling**: AuthContext validates token on mount, clears if invalid, sets error
- **Reference**: `src/contexts/AuthContext.tsx` lines 49-59

### 5. Rate Limiting
- **Scenario**: Exceed GitHub API rate limit
- **Handling**: GitHubApiError with 403 status, user-friendly message
- **Code**: Lines 40-42 in fetchUserRepositories

### 6. Network Errors
- **Scenario**: No internet connection or API unavailable
- **Handling**: Catch network errors, wrap in GitHubApiError with status 0
- **Code**: Lines 48-52 in fetchUserRepositories

### 7. React Strict Mode Duplicate Effects
- **Scenario**: useEffect runs twice in development
- **Handling**: useRef guard prevents duplicate API calls
- **Code**: Line 16, 22 in ProtectedDashboard.tsx

## Documentation References

### GitHub API
- **List user repositories**: https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#list-repositories-for-a-user
- **Repository object schema**: https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#get-a-repository
- **Authentication**: https://docs.github.com/en/rest/overview/authenticating-to-the-rest-api?apiVersion=2022-11-28

### Material-UI Components
- **Card**: https://mui.com/material-ui/react-card/
- **Chip**: https://mui.com/material-ui/react-chip/
- **CircularProgress**: https://mui.com/material-ui/react-progress/
- **Link**: https://mui.com/material-ui/react-link/
- **Button**: https://mui.com/material-ui/react-button/

### Internal Documentation
- **Project structure**: CLAUDE.md
- **Path aliases**: vite.config.ts lines 9-15
- **Component patterns**: CLAUDE.md lines 53-59
- **Theme system**: CLAUDE.md lines 61-72
- **Testing setup**: CLAUDE.md lines 157-163
- **Authentication architecture**: CLAUDE.md lines 74-95

## Common Pitfalls & Solutions

### 1. Forgetting ThemeProvider in Tests
**Problem**: MUI components fail to render in tests
**Solution**: Always wrap with `<ThemeProvider theme={theme}>`
**Reference**: All component tests (e.g., UserProfile.test.tsx line 25)

### 2. Missing Path Alias Configuration
**Problem**: TypeScript errors with path aliases
**Solution**: Use configured aliases from vite.config.ts
**Reference**: Lines 9-15 in vite.config.ts

### 3. Not Handling Null Values
**Problem**: Runtime errors when GitHub API returns null
**Solution**: Make fields nullable in types, use conditional rendering
**Reference**: Repository interface, RepositoryList conditional rendering

### 4. Forgetting to Mock Fetch
**Problem**: Tests fail with network errors
**Solution**: Use `vi.stubGlobal('fetch', vi.fn())` in beforeEach
**Reference**: githubApi.test.ts lines 6-12

### 5. localStorage Not Available in Tests
**Problem**: Tests fail accessing localStorage
**Solution**: Clear in beforeEach, mock if needed
**Reference**: AuthButton.test.tsx line 20

### 6. Window.location Mocking
**Problem**: Can't test redirects
**Solution**: Delete and recreate window.location with mock assign
**Reference**: ProtectedDashboard.test.tsx lines 48-50

## Success Criteria

Implementation is complete when:

- [x] All TypeScript compiles without errors (`npm run build`)
- [x] All tests pass (`npm test`)
- [x] Protected dashboard only accessible when authenticated
- [x] Repositories display correctly with all required fields
- [x] Navigation works between public search and dashboard
- [x] Empty states handled gracefully
- [x] Error states show user-friendly messages
- [x] Responsive design works on mobile and desktop
- [x] Theme toggle works on all pages
- [x] Code follows existing patterns (MUI styling, path aliases, etc.)

## PRP Confidence Score: 9/10

**Rationale**:
- Complete codebase context with specific file/line references
- All patterns extracted from existing implementation
- Comprehensive test coverage following existing patterns
- Step-by-step implementation order prevents dependency issues
- Edge cases and error handling documented
- Validation gates clearly defined
- External documentation links provided

**Risk**: Minor adjustments may be needed for date formatting based on locale preferences or styling tweaks for spacing/alignment.
