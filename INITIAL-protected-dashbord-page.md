## FEATURE:

- Create protected dashboard page

**Features:**
Protected dashboard route
  - Show public repos list (top 10):
    - Repo name (link na GitHub)
    - Description
    - Stars count
    - Primary language
    - Last updated


## CODEBASE CONTEXT:

### Current Application State

**Routing System:**
- Simple pathname-based routing without React Router
- Location: [src/App.tsx](src/App.tsx:5-18)
- Current routes:
  - `/` → Dashboard (public search page)
  - `/auth/callback` → AuthCallback (OAuth callback handler)
- Routing logic: `window.location.pathname === '/auth/callback'`

**Authentication System:**
Currently implemented in [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx):
- **State management:**
  - Line 13: Token storage key: `'github_auth_token'`
  - Line 24: Initializes token from localStorage
  - Line 78: `isAuthenticated` = `Boolean(accessToken && user)`
- **Methods available:**
  - Line 67-70: `login()` - initiates OAuth flow
  - Line 72-76: `logout()` - clears token and user
  - Line 8: `setAccessToken()` - updates token
- **Hook usage:** `const { accessToken, isAuthenticated, user } = useAuth()`

**Current Dashboard Page:**
Location: [src/pages/Dashboard/Dashboard.tsx](src/pages/Dashboard/Dashboard.tsx:11-64)
- Line 12: Uses `useAuth()` to get `accessToken`
- Line 13-15: Local state for user search (user, loading, error)
- Line 17-34: `handleSearch()` function calls `fetchGitHubUser(username, accessToken)`
- Line 45-48: Header with "devfinder" title
- Line 49-52: Top-right controls: AuthButton + ThemeToggle
- Line 55: SearchBar component
- Line 57-60: UserProfile component (conditionally rendered)

**Existing Components:**
1. **UserProfile** - [src/components/UserProfile/UserProfile.tsx](src/components/UserProfile/UserProfile.tsx)
   - Displays user info in Card with Avatar, name, bio, location, blog
   - Line 75-111: Stats box showing Repos/Followers/Following counts
   - Uses MUI Card, CardContent, Avatar, Typography, Box, Link
   - Responsive design with `sx` prop

2. **SearchBar** - [src/components/SearchBar/SearchBar.tsx](src/components/SearchBar/SearchBar.tsx)
   - Input field with search icon
   - Props: `onSearch`, `loading`, `error`
   - Already integrated in current Dashboard

3. **AuthButton** - [src/components/AuthButton/AuthButton.tsx](src/components/AuthButton/AuthButton.tsx)
   - Shows "Login" when not authenticated
   - Shows user avatar + "Logout" when authenticated
   - Uses `useAuth()` hook

### GitHub API Layer

**Current API Implementation:**
Location: [src/services/api/githubApi.ts](src/services/api/githubApi.ts:3-67)

**Existing function:**
- Line 11-53: `fetchGitHubUser(username, accessToken?)` - searches users
- Line 3: Base URL: `'https://api.github.com'`
- Line 26-28: Adds Authorization header if accessToken provided
- Line 34-40: Error handling (404, 403 rate limit, etc.)

**Missing function (needs to be created):**
- Function to fetch user repositories: `GET /users/{username}/repos`
- Should support:
  - Sorting by `updated` (most recent first)
  - Limiting results (`per_page=10`)
  - Including fields: name, description, stargazers_count, language, updated_at, html_url

**GitHub API endpoints documentation:**
- User repos: `https://api.github.com/users/{username}/repos?sort=updated&per_page=10`
- Requires same auth pattern as `fetchGitHubUser()`

### Type Definitions

Location: [src/types/index.ts](src/types/index.ts:1-77)

**Existing types:**
- Line 18-30: `GitHubUser` - user profile data
- Line 33-38: `GitHubApiError` - custom error class
- Line 49-55: `AuthUser` - authenticated user data
- Line 9-15: `Repository` - **ALREADY EXISTS but minimal** (id, name, full_name, description)

**Type to extend:**
Update `Repository` interface (line 9-15) to include:
```typescript
export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;              // Add: link to GitHub repo
  stargazers_count: number;      // Add: stars count
  language: string | null;        // Add: primary language
  updated_at: string;             // Add: last updated (ISO 8601)
}
```

### Component Structure Pattern

Follow existing pattern from [src/components/UserProfile/](src/components/UserProfile/):
```
ComponentName/
├── ComponentName.tsx       # Main component
├── ComponentName.test.tsx  # Vitest + React Testing Library tests
└── index.ts               # Re-export for clean imports
```

**Styling pattern:**
- [src/components/UserProfile/UserProfile.tsx](src/components/UserProfile/UserProfile.tsx:12-18)
- All styling via MUI `sx` prop (NO separate CSS files)
- Uses theme values: `bgcolor: 'background.default'`, `color: 'text.secondary'`
- Responsive design with breakpoints: `sx={{ xs: value, sm: value }}`

### Path Aliases

Configured in [vite.config.ts](vite.config.ts:9-15):
```typescript
'@' → './src'
'@components' → './src/components'
'@pages' → './src/pages'
'@theme' → './src/theme'
'@types' → './src/types'
```

**Usage examples from codebase:**
- `import { useAuth } from '@/contexts/AuthContext'`
- `import UserProfile from '@components/UserProfile'`
- `import Dashboard from '@pages/Dashboard'`
- `import { GitHubUser } from '@types'`


## EXAMPLES:

### 1. Create Protected Route Pattern

**Current routing:** [src/App.tsx](src/App.tsx:5-18)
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

**Enhanced routing for protected route:**
```typescript
function App() {
  const [currentRoute, setCurrentRoute] = useState('/')

  useEffect(() => {
    setCurrentRoute(window.location.pathname)
  }, [])

  if (currentRoute === '/auth/callback') {
    return <AuthCallback />
  }

  if (currentRoute === '/dashboard') {
    return <ProtectedDashboard />  // New protected page
  }

  return <Dashboard />  // Rename to PublicSearch
}
```

**Protection logic in ProtectedDashboard:**
```typescript
export default function ProtectedDashboard() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <CircularProgress />  // MUI loading spinner
  }

  if (!isAuthenticated) {
    // Redirect to home or show login prompt
    window.location.pathname = '/'
    return null
  }

  // Render protected content
  return <Box>...</Box>
}
```

### 2. Fetch User Repositories

**Pattern from existing API:** [src/services/api/githubApi.ts](src/services/api/githubApi.ts:11-53)

**New function to add:**
```typescript
export async function fetchUserRepositories(
  username: string,
  accessToken?: string | null
): Promise<Repository[]> {
  if (!username || username.trim() === '') {
    throw new Error('Username is required');
  }

  const url = `${GITHUB_API_BASE}/users/${username.trim()}/repos?sort=updated&per_page=10`;

  const headers: HeadersInit = {
    'Accept': 'application/vnd.github+json',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(url, { headers });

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
    if (error instanceof GitHubApiError) {
      throw error;
    }
    throw new GitHubApiError(0, 'Network error. Please check your connection.');
  }
}
```

### 3. Repository List Component

**Based on UserProfile pattern:** [src/components/UserProfile/UserProfile.tsx](src/components/UserProfile/UserProfile.tsx:10-115)

```typescript
// src/components/RepositoryList/RepositoryList.tsx
import { Box, Card, CardContent, Typography, Link, Chip } from '@mui/material';
import { Star } from '@mui/icons-material';
import { Repository } from '@types';

interface RepositoryListProps {
  repositories: Repository[];
}

export default function RepositoryList({ repositories }: RepositoryListProps) {
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {repositories.map((repo) => (
        <Card key={repo.id}>
          <CardContent>
            <Link
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              variant="h3"
              sx={{ textDecoration: 'none' }}
            >
              {repo.name}
            </Link>

            {repo.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {repo.description}
              </Typography>
            )}

            <Box sx={{ display: 'flex', gap: 2, mt: 2, alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Star fontSize="small" />
                <Typography variant="body2">{repo.stargazers_count}</Typography>
              </Box>

              {repo.language && (
                <Chip label={repo.language} size="small" />
              )}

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

### 4. Protected Dashboard Implementation

```typescript
// src/pages/ProtectedDashboard/ProtectedDashboard.tsx
import { useState, useEffect } from 'react';
import { Container, Box, Typography, CircularProgress } from '@mui/material';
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

  useEffect(() => {
    async function loadRepositories() {
      if (!isAuthenticated || !user) return;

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

  // Show loading while checking auth
  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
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
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h2" component="h1">
          My Repositories
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <AuthButton />
          <ThemeToggle />
        </Box>
      </Box>

      {loading && <CircularProgress />}
      {error && <Typography color="error">{error}</Typography>}
      {!loading && !error && <RepositoryList repositories={repositories} />}
    </Container>
  );
}
```

### 5. Testing Pattern

**Follow pattern from:** [src/services/api/githubApi.test.ts](src/services/api/githubApi.test.ts)

```typescript
// src/services/api/githubApi.test.ts - example for new function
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
      })
    ));

    const result = await fetchUserRepositories('testuser', 'token123');
    expect(result).toEqual(mockRepos);
  });

  it('should handle 404 error', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 404,
      })
    ));

    await expect(fetchUserRepositories('nonexistent')).rejects.toThrow(GitHubApiError);
  });
});
```


## DOCUMENTATION:

**GitHub API References:**
- [Users Repositories API](https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#list-repositories-for-a-user)
- [Repository Response Schema](https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#get-a-repository)
- [Authentication with GitHub Apps](https://docs.github.com/en/rest/overview/authenticating-to-the-rest-api?apiVersion=2022-11-28)

**Material-UI Components:**
- [Card](https://mui.com/material-ui/react-card/)
- [Chip](https://mui.com/material-ui/react-chip/)
- [CircularProgress](https://mui.com/material-ui/react-progress/)
- [Link](https://mui.com/material-ui/react-link/)

**Internal Documentation:**
- Project structure: [CLAUDE.md](CLAUDE.md)
- Path aliases: [vite.config.ts](vite.config.ts:9-15)
- Component patterns: [CLAUDE.md:53-59](CLAUDE.md#component-structure)
- Theme system: [CLAUDE.md:61-72](CLAUDE.md#theme-system)
- Testing setup: [CLAUDE.md:157-163](CLAUDE.md#testing)


## OTHER CONSIDERATIONS:

- Aktualnu dashboard page premenuj na PublicSearch - bude sa zobrazovat nadalej ako home page
- Novu Dashboard page sprav viac detailnejsiu ako public page

### Edge Cases to Handle:

1. **Authentication state changes:**
   - User logs out while on protected page → redirect to home
   - Token expires during page view → show error, prompt to re-login

2. **Empty repository list:**
   - User has 0 public repos → show friendly message instead of empty list
   - Example: `<Typography>No public repositories found</Typography>`

3. **Rate limiting:**
   - Without auth: 60 req/hour (already handled in [githubApi.ts](src/services/api/githubApi.ts:37-39))
   - Protected page should always use authenticated requests

4. **Navigation:**
   - Add link from PublicSearch to Dashboard (when authenticated)
   - Add link from Dashboard back to PublicSearch
   - Consider navigation component/menu for future scalability

5. **Loading states:**
   - Show loading spinner while fetching repos
   - Disable navigation during auth check
   - Pattern: [Dashboard.tsx](src/pages/Dashboard/Dashboard.tsx:14-32)

6. **Responsive design:**
   - Repository cards should stack on mobile
   - Use MUI breakpoints: `sx={{ xs: {}, sm: {}, md: {} }}`
   - Follow UserProfile responsive pattern: [UserProfile.tsx](src/components/UserProfile/UserProfile.tsx:16-28)

### Existing Patterns to Follow:

1. **Error handling:** Use `GitHubApiError` class ([types/index.ts](src/types/index.ts:33-38))
2. **State management:** Local `useState` for component state, Context for global auth
3. **API calls:** Async/await with try/catch, similar to [Dashboard.tsx](src/pages/Dashboard/Dashboard.tsx:17-34)
4. **Styling:** MUI `sx` prop only, no CSS files ([CLAUDE.md:62](CLAUDE.md))
5. **Testing:** Co-located `.test.tsx` files with Vitest + RTL
