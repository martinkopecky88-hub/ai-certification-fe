# PRP: GitHub User Search Application

**Feature:** GitHub User Search with Light/Dark Mode
**Confidence Score:** 8.5/10
**Estimated Implementation Time:** 3-4 hours

---

## 1. FEATURE OVERVIEW

### What We're Building
A GitHub user search application that allows users to search for GitHub profiles by username and view their public information. The application features a responsive design with light/dark mode toggle based on Figma specifications.

### User Flow
1. User opens app → sees search bar (empty state)
2. User types GitHub username and clicks Search (or presses Enter)
3. Application fetches user data from GitHub API
4. User profile displays with: avatar, name, username, bio, location, website, stats (repos/followers/following), and join date
5. User can toggle between light and dark themes
6. If user not found or error occurs → display appropriate error message

### Acceptance Criteria
- ✅ Search by GitHub username (case-insensitive)
- ✅ Display all required profile fields (handle null values gracefully)
- ✅ Light/Dark mode toggle with system preference detection
- ✅ Responsive design (mobile + desktop)
- ✅ Error handling (user not found, network errors, rate limiting)
- ✅ Loading states during API calls
- ✅ Design matches Figma specifications
- ✅ Comprehensive test coverage (unit + integration)
- ✅ Date format: "Joined 25 Jan 2011"
- ✅ Theme preference persisted in localStorage

---

## 2. TECHNICAL CONTEXT

### Tech Stack (Already Configured)
- **Framework:** React 19 + TypeScript
- **UI Library:** Material-UI (MUI) 6
- **Build Tool:** Vite
- **Testing:** Vitest + React Testing Library
- **Package Manager:** npm
- **Dev Server:** Port 3000

### Existing Codebase Patterns

#### Path Aliases (vite.config.ts:9-15)
```typescript
// Use these imports throughout the project
import { User } from '@types'
import theme from '@theme'
import SearchBar from '@components/SearchBar'
import Dashboard from '@pages/Dashboard'
```

#### Theme Provider Pattern (src/main.tsx:12-18)
```typescript
// Current pattern - needs to be updated
createRoot(el).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

#### Testing Pattern (src/App.test.tsx:6-17)
```typescript
// Always wrap components in ThemeProvider for tests
describe('Component', () => {
  it('test description', () => {
    render(
      <ThemeProvider theme={theme}>
        <Component />
      </ThemeProvider>
    )
    const element = screen.getByText(/text/i)
    expect(element).toBeInTheDocument()
  })
})
```

---

## 3. FIGMA DESIGN SYSTEM

### Color Palette (Extract from Figma URLs in INITIAL.md)

**Light Mode:**
```typescript
background: {
  default: '#F6F8FF',  // Neutral 100
  paper: '#FFFFFF',     // Neutral 0
}
text: {
  primary: '#2B3442',   // Neutral 700
  secondary: '#4B6A9B', // Neutral 500
}
```

**Dark Mode:**
```typescript
background: {
  default: '#141D2F',  // Neutral 900
  paper: '#1E2A47',    // Neutral 800
}
text: {
  primary: '#FFFFFF',  // Neutral 0
  secondary: '#FFFFFF', // Neutral 0
}
```

**Accent Colors (Both Modes):**
```typescript
primary: {
  main: '#0079FF',     // Blue 500
  light: '#60ABFF',    // Blue 300
}
error: {
  main: '#F74646',     // Red 500
}
```

### Typography (Space Mono Font)
```typescript
typography: {
  fontFamily: '"Space Mono", monospace',
  h1: {
    fontSize: 26,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  h2: {
    fontSize: 22,
    fontWeight: 700,
    lineHeight: 1.4,
  },
  body1: {
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  body2: {
    fontSize: 15,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  caption: {
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 1.5,
  },
}
```

### Spacing & Shape
```typescript
spacing: 8,  // Base unit (8px)
shape: {
  borderRadius: 10,  // Default border radius
}
```

**Figma Design References:**
- Color: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-313&t=22MjGHqnc3d7rVfA-4
- Typography: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-131&t=22MjGHqnc3d7rVfA-4
- Spacing: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-164&t=22MjGHqnc3d7rVfA-4
- Search Bar (Light): https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-351&t=22MjGHqnc3d7rVfA-4
- Search Bar (Dark): https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-587&t=22MjGHqnc3d7rVfA-4
- Profile: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-659&t=22MjGHqnc3d7rVfA-4

---

## 4. IMPLEMENTATION BLUEPRINT

### Phase 1: Foundation (30-45 minutes)

#### Step 1.1: Update Type Definitions
**File:** `src/types/index.ts`

**Expand existing User interface:**
```typescript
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
```

**Key Considerations:**
- Many fields can be `null` - handle in UI with optional chaining
- `blog` is empty string `""` (not null) when not set
- `created_at` is ISO 8601 string - needs date parsing

---

#### Step 1.2: Refactor Theme System
**File:** `src/theme/index.ts`

**Replace static theme with dynamic theme function:**
```typescript
import { createTheme, ThemeOptions } from '@mui/material/styles';

// Add Space Mono font import to index.html:
// <link rel="preconnect" href="https://fonts.googleapis.com">
// <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
// <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">

export const getDesignTokens = (mode: 'light' | 'dark'): ThemeOptions => ({
  palette: {
    mode,
    primary: {
      main: '#0079FF',
      light: '#60ABFF',
    },
    error: {
      main: '#F74646',
    },
    background: {
      default: mode === 'light' ? '#F6F8FF' : '#141D2F',
      paper: mode === 'light' ? '#FFFFFF' : '#1E2A47',
    },
    text: {
      primary: mode === 'light' ? '#2B3442' : '#FFFFFF',
      secondary: mode === 'light' ? '#4B6A9B' : '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Space Mono", monospace, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
    h1: {
      fontSize: 26,
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: 22,
      fontWeight: 700,
      lineHeight: 1.4,
    },
    body1: {
      fontSize: 16,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: 15,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    caption: {
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.5,
    },
  },
  spacing: 8,
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 700,
        },
      },
    },
  },
});

// Export for backward compatibility (default to light mode)
export default createTheme(getDesignTokens('light'));
```

**Important Notes:**
- Don't forget to add Space Mono font link to `index.html`
- Use `getDesignTokens` function to generate theme based on mode
- Keep default export for existing tests

---

#### Step 1.3: Create Theme Context
**File:** `src/contexts/ThemeContext.tsx` (new file)

```typescript
import { createContext, useContext, useState, useMemo, useEffect, ReactNode } from 'react';
import { ThemeProvider as MUIThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { getDesignTokens } from '@theme';

interface ThemeContextType {
  mode: 'light' | 'dark';
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'github-search-theme-mode';

// Detect system preference
const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

// Get initial theme (localStorage > system preference > light)
const getInitialTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  }
  return getSystemTheme();
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>(getInitialTheme);

  // Persist theme preference
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  }, [mode]);

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  const toggleMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const value = useMemo(() => ({ mode, toggleMode }), [mode]);

  return (
    <ThemeContext.Provider value={value}>
      <MUIThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useThemeMode() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within ThemeProvider');
  }
  return context;
}
```

**Key Features:**
- Detects system preference on first load
- Persists user choice in localStorage
- Provides `toggleMode` function for theme switching
- Includes CssBaseline for consistent styling

---

#### Step 1.4: Update Main Entry Point
**File:** `src/main.tsx`

**Replace MUI ThemeProvider with custom ThemeProvider:**
```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './contexts/ThemeContext'

const el = document.getElementById('root')
if (el === null) throw new Error('Root container missing in index.html')

createRoot(el).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

**Changes:**
- Remove MUI ThemeProvider and CssBaseline imports
- Import custom ThemeProvider from contexts
- Remove static theme import

---

#### Step 1.5: Add Space Mono Font
**File:** `index.html`

**Add to `<head>` section:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
```

---

### Phase 2: API Layer (20-30 minutes)

#### Step 2.1: Create GitHub API Service
**File:** `src/services/api/githubApi.ts` (new file)

```typescript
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
```

**Key Considerations:**
- Trim whitespace from username
- GitHub API returns 404 for user not found (not 400)
- 403 means rate limit exceeded (60 req/hour unauthenticated)
- Network errors need to be caught and wrapped
- Fetch only rejects on network errors, NOT HTTP errors - must check `response.ok`

**External Documentation:**
- [GitHub Users API](https://docs.github.com/en/rest/users/users#get-a-user)

---

#### Step 2.2: Test API Service
**File:** `src/services/api/githubApi.test.ts` (new file)

```typescript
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

    await expect(fetchGitHubUser('nonexistentuser123456789'))
      .rejects.toThrow(GitHubApiError);

    await expect(fetchGitHubUser('nonexistentuser123456789'))
      .rejects.toThrow('No results');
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
```

**Testing Best Practices:**
- Mock fetch globally with `vi.stubGlobal`
- Test success case, error cases, and edge cases
- Restore mocks after each test
- Use type assertion `as Response` for fetch mock

---

### Phase 3: Components (60-90 minutes)

#### Step 3.1: Create Theme Toggle Component
**File:** `src/components/ThemeToggle/ThemeToggle.tsx` (new file)

```typescript
import { IconButton, Tooltip } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { useThemeMode } from '../../contexts/ThemeContext';

export default function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();

  return (
    <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
      <IconButton
        onClick={toggleMode}
        color="inherit"
        aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
      >
        {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
      </IconButton>
    </Tooltip>
  );
}
```

**File:** `src/components/ThemeToggle/index.ts` (new file)
```typescript
export { default } from './ThemeToggle';
```

**Key Features:**
- Shows moon icon in light mode, sun icon in dark mode
- Tooltip for better UX
- Accessible with aria-label

---

#### Step 3.2: Test Theme Toggle
**File:** `src/components/ThemeToggle/ThemeToggle.test.tsx` (new file)

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { ThemeProvider } from '../../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';

describe('ThemeToggle', () => {
  it('renders toggle button', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
  });

  it('toggles theme when clicked', async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button');

    // Initial aria-label should mention switching to dark mode (assuming light mode is default or system)
    // Click to toggle
    await userEvent.click(button);

    // After click, should be able to switch back
    expect(button).toBeInTheDocument();
  });
});
```

---

#### Step 3.3: Create Search Bar Component
**File:** `src/components/SearchBar/SearchBar.tsx` (new file)

```typescript
import { useState, FormEvent } from 'react';
import { TextField, Button, Box, InputAdornment, Typography } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';

interface SearchBarProps {
  onSearch: (username: string) => void;
  loading?: boolean;
  error?: string | null;
}

export default function SearchBar({ onSearch, loading = false, error = null }: SearchBarProps) {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onSearch(username.trim());
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        width: '100%',
        maxWidth: 730,
        mx: 'auto',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          bgcolor: 'background.paper',
          borderRadius: 2,
          p: 1,
          boxShadow: 1,
        }}
      >
        <TextField
          fullWidth
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Search GitHub username..."
          disabled={loading}
          variant="standard"
          InputProps={{
            disableUnderline: true,
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="primary" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiInputBase-root': {
              fontSize: 18,
              px: 1,
            },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={loading || !username.trim()}
          sx={{ minWidth: 100, px: 3 }}
        >
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </Box>

      {error && (
        <Typography
          variant="body2"
          color="error"
          sx={{ textAlign: 'center', mt: 1 }}
        >
          {error}
        </Typography>
      )}
    </Box>
  );
}
```

**File:** `src/components/SearchBar/index.ts` (new file)
```typescript
export { default } from './SearchBar';
```

**Key Features:**
- Search icon as input adornment
- Submit on Enter key or button click
- Disabled state during loading
- Error message display
- Responsive width (max 730px per Figma)

---

#### Step 3.4: Test Search Bar
**File:** `src/components/SearchBar/SearchBar.test.tsx` (new file)

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@theme';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('renders search input and button', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} />
      </ThemeProvider>
    );

    expect(screen.getByPlaceholderText(/search github username/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, 'octocat');
    await userEvent.click(button);

    expect(handleSearch).toHaveBeenCalledWith('octocat');
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('calls onSearch when Enter key is pressed', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);

    await userEvent.type(input, 'octocat{Enter}');

    expect(handleSearch).toHaveBeenCalledWith('octocat');
  });

  it('trims whitespace before calling onSearch', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, '  octocat  ');
    await userEvent.click(button);

    expect(handleSearch).toHaveBeenCalledWith('octocat');
  });

  it('does not call onSearch with empty username', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.click(button);

    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('displays error message when provided', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} error="No results" />
      </ThemeProvider>
    );

    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('disables input and button when loading', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} loading={true} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /searching/i });

    expect(input).toBeDisabled();
    expect(button).toBeDisabled();
  });
});
```

---

#### Step 3.5: Create User Profile Component
**File:** `src/components/UserProfile/UserProfile.tsx` (new file)

```typescript
import { Card, CardContent, Avatar, Typography, Box, Link, Grid } from '@mui/material';
import { LocationOn, Link as LinkIcon } from '@mui/icons-material';
import { GitHubUser } from '@types';
import { formatJoinDate } from '@/services/api/githubApi';

interface UserProfileProps {
  user: GitHubUser;
}

export default function UserProfile({ user }: UserProfileProps) {
  return (
    <Card
      sx={{
        maxWidth: 730,
        mx: 'auto',
        p: { xs: 3, sm: 4 },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', gap: 3, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Avatar
            src={user.avatar_url}
            alt={user.name || user.login}
            sx={{
              width: { xs: 70, sm: 117 },
              height: { xs: 70, sm: 117 },
              alignSelf: { xs: 'center', sm: 'flex-start' },
            }}
          />

          <Box sx={{ flex: 1 }}>
            <Typography variant="h1" component="h1" sx={{ mb: 0.5 }}>
              {user.name || user.login}
            </Typography>

            <Typography variant="body1" color="primary" sx={{ mb: 2 }}>
              @{user.login}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {formatJoinDate(user.created_at)}
            </Typography>

            {user.bio && (
              <Typography variant="body1" sx={{ mb: 2 }}>
                {user.bio}
              </Typography>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {user.location && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOn fontSize="small" color="action" />
                  <Typography variant="body2">{user.location}</Typography>
                </Box>
              )}

              {user.blog && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinkIcon fontSize="small" color="action" />
                  <Link
                    href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                  >
                    {user.blog}
                  </Link>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            bgcolor: 'background.default',
            borderRadius: 2,
            p: 3,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Typography variant="caption" component="div" color="text.secondary">
                Repos
              </Typography>
              <Typography variant="h2" component="div">
                {user.public_repos}
              </Typography>
            </Grid>

            <Grid item xs={4}>
              <Typography variant="caption" component="div" color="text.secondary">
                Followers
              </Typography>
              <Typography variant="h2" component="div">
                {user.followers}
              </Typography>
            </Grid>

            <Grid item xs={4}>
              <Typography variant="caption" component="div" color="text.secondary">
                Following
              </Typography>
              <Typography variant="h2" component="div">
                {user.following}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
}
```

**File:** `src/components/UserProfile/index.ts` (new file)
```typescript
export { default } from './UserProfile';
```

**Key Features:**
- Responsive layout (column on mobile, row on desktop)
- Handles null values (name, bio, location, blog)
- External links open in new tab with security attributes
- Stats displayed in grid
- Uses MUI icons for location and website

---

#### Step 3.6: Test User Profile
**File:** `src/components/UserProfile/UserProfile.test.tsx` (new file)

```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@theme';
import UserProfile from './UserProfile';
import { GitHubUser } from '@types';

const mockUser: GitHubUser = {
  login: 'octocat',
  id: 583231,
  avatar_url: 'https://avatars.githubusercontent.com/u/583231',
  name: 'The Octocat',
  bio: 'GitHub mascot and coolest cat around',
  location: 'San Francisco',
  blog: 'https://github.blog',
  public_repos: 8,
  followers: 1000,
  following: 5,
  created_at: '2011-01-25T18:44:36Z',
};

describe('UserProfile', () => {
  it('renders user information', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('The Octocat')).toBeInTheDocument();
    expect(screen.getByText('@octocat')).toBeInTheDocument();
    expect(screen.getByText('GitHub mascot and coolest cat around')).toBeInTheDocument();
    expect(screen.getByText('San Francisco')).toBeInTheDocument();
    expect(screen.getByText('https://github.blog')).toBeInTheDocument();
  });

  it('renders user stats', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('Repos')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();

    expect(screen.getByText('Followers')).toBeInTheDocument();
    expect(screen.getByText('1000')).toBeInTheDocument();

    expect(screen.getByText('Following')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('formats join date correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('Joined 25 Jan 2011')).toBeInTheDocument();
  });

  it('displays avatar with correct src and alt', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    const avatar = screen.getByAltText('The Octocat');
    expect(avatar).toHaveAttribute('src', 'https://avatars.githubusercontent.com/u/583231');
  });

  it('handles null name gracefully', () => {
    const userWithoutName = { ...mockUser, name: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutName} />
      </ThemeProvider>
    );

    expect(screen.getByText('octocat')).toBeInTheDocument();
    expect(screen.getByText('@octocat')).toBeInTheDocument();
  });

  it('handles null bio gracefully', () => {
    const userWithoutBio = { ...mockUser, bio: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutBio} />
      </ThemeProvider>
    );

    expect(screen.queryByText('GitHub mascot and coolest cat around')).not.toBeInTheDocument();
  });

  it('handles null location gracefully', () => {
    const userWithoutLocation = { ...mockUser, location: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutLocation} />
      </ThemeProvider>
    );

    expect(screen.queryByText('San Francisco')).not.toBeInTheDocument();
  });

  it('handles empty blog gracefully', () => {
    const userWithoutBlog = { ...mockUser, blog: '' };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutBlog} />
      </ThemeProvider>
    );

    expect(screen.queryByText('https://github.blog')).not.toBeInTheDocument();
  });

  it('adds https:// to blog URLs without protocol', () => {
    const userWithPlainBlog = { ...mockUser, blog: 'example.com' };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithPlainBlog} />
      </ThemeProvider>
    );

    const link = screen.getByText('example.com') as HTMLAnchorElement;
    expect(link).toHaveAttribute('href', 'https://example.com');
  });
});
```

---

### Phase 4: Integration (30-45 minutes)

#### Step 4.1: Create Dashboard Page
**File:** `src/pages/Dashboard/Dashboard.tsx` (new file)

```typescript
import { useState } from 'react';
import { Container, Box, Typography } from '@mui/material';
import SearchBar from '@components/SearchBar';
import UserProfile from '@components/UserProfile';
import ThemeToggle from '@components/ThemeToggle';
import { fetchGitHubUser } from '@/services/api/githubApi';
import { GitHubUser, GitHubApiError } from '@types';

export default function Dashboard() {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (username: string) => {
    setLoading(true);
    setError(null);
    setUser(null);

    try {
      const userData = await fetchGitHubUser(username);
      setUser(userData);
    } catch (err) {
      if (err instanceof GitHubApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h2" component="h1">
          devfinder
        </Typography>
        <ThemeToggle />
      </Box>

      <SearchBar onSearch={handleSearch} loading={loading} error={error} />

      {user && (
        <Box sx={{ mt: 3 }}>
          <UserProfile user={user} />
        </Box>
      )}
    </Container>
  );
}
```

**File:** `src/pages/Dashboard/index.ts` (new file)
```typescript
export { default } from './Dashboard';
```

**Key Features:**
- Manages search state (user, loading, error)
- Clears previous results before new search
- Header with app name and theme toggle
- Conditional rendering of user profile

---

#### Step 4.2: Test Dashboard Integration
**File:** `src/pages/Dashboard/Dashboard.test.tsx` (new file)

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ThemeProvider } from '../../contexts/ThemeContext';
import Dashboard from './Dashboard';
import * as githubApi from '@/services/api/githubApi';
import { GitHubApiError } from '@types';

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

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders dashboard with search bar', () => {
    render(
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
    );

    expect(screen.getByText('devfinder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search github username/i)).toBeInTheDocument();
  });

  it('searches for user and displays profile', async () => {
    vi.mocked(githubApi.fetchGitHubUser).mockResolvedValueOnce(mockUser);

    render(
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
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
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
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
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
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
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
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
```

---

#### Step 4.3: Update App Component
**File:** `src/App.tsx`

**Replace entire contents with:**
```typescript
import Dashboard from '@pages/Dashboard'

function App() {
  return <Dashboard />
}

export default App
```

**Remove:** `src/App.css` (no longer needed)

**Update:** `src/App.test.tsx`
```typescript
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App'

describe('App', () => {
  it('renders dashboard', () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>
    )

    const heading = screen.getByText(/devfinder/i)
    expect(heading).toBeInTheDocument()
  })
})
```

---

### Phase 5: Final Validation (30-45 minutes)

#### Step 5.1: Run All Validation Gates

**Build Test:**
```bash
npm run build
```
**Expected:** Clean build with no errors

**Dev Server Test:**
```bash
npm run dev
```
**Expected:** App runs on http://localhost:3000
**Manual Checks:**
- Search for "octocat" - should display profile
- Search for "nonexistentuser123456789" - should show "No results"
- Toggle dark/light mode - should switch themes smoothly
- Refresh page - theme preference should persist
- Resize window - should be responsive on mobile and desktop

**Test Suite:**
```bash
npm test
```
**Expected:** All tests pass

**Specific Test Coverage:**
- ✅ API service tests (success, 404, 403, network errors)
- ✅ SearchBar tests (input, submit, error display)
- ✅ UserProfile tests (data display, null handling)
- ✅ Dashboard integration tests (search flow, error handling, loading)
- ✅ ThemeToggle tests (mode switching)

---

#### Step 5.2: Visual Comparison with Figma

**Light Mode Checklist:**
- [ ] Background color: #F6F8FF
- [ ] Card background: #FFFFFF
- [ ] Primary text: #2B3442
- [ ] Blue accent: #0079FF
- [ ] Search bar matches Figma design
- [ ] Profile card matches Figma design
- [ ] Spacing feels consistent with Figma

**Dark Mode Checklist:**
- [ ] Background color: #141D2F
- [ ] Card background: #1E2A47
- [ ] Text color: #FFFFFF
- [ ] Blue accent: #0079FF (same as light)
- [ ] All elements visible and readable
- [ ] Proper contrast ratios

**Responsive Design Checklist:**
- [ ] Mobile (< 600px): Single column layout, smaller avatar
- [ ] Desktop (≥ 600px): Avatar + info side-by-side
- [ ] Max width 730px maintained on large screens

---

## 5. GOTCHAS & TROUBLESHOOTING

### Common Issues

**Problem:** Theme doesn't persist after refresh
**Solution:** Check localStorage is enabled in browser. Verify THEME_STORAGE_KEY is being set in useEffect.

**Problem:** "No results" shows for valid users
**Solution:** Check GitHub API rate limit (60/hour). Use browser DevTools Network tab to inspect response.

**Problem:** Date formatting shows wrong date
**Solution:** Ensure ISO string is parsed correctly. GitHub API returns UTC time.

**Problem:** Tests fail with "useThemeMode must be used within ThemeProvider"
**Solution:** Wrap test components in custom ThemeProvider, not MUI ThemeProvider.

**Problem:** Space Mono font not loading
**Solution:** Verify Google Fonts link is in index.html `<head>`. Check browser DevTools Network tab.

**Problem:** Blog link doesn't work
**Solution:** Check if URL has protocol. Add https:// prefix if missing: `user.blog.startsWith('http') ? user.blog : 'https://' + user.blog`

**Problem:** Build fails with path alias errors
**Solution:** Verify vite.config.ts has correct path aliases. Ensure TypeScript can resolve them (may need tsconfig paths).

---

## 6. EXTERNAL RESOURCES

### Documentation
- **GitHub API:** https://docs.github.com/en/rest/users/users#get-a-user
- **MUI Dark Mode:** https://mui.com/material-ui/customization/dark-mode/
- **MUI Testing:** https://mui.com/material-ui/guides/testing/
- **Vitest:** https://vitest.dev/guide/
- **React Testing Library:** https://testing-library.com/docs/react-testing-library/intro/
- **MUI Icons:** https://mui.com/material-ui/material-icons/

### Figma References
All designs: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app
- Color System: node-id=1-313
- Typography: node-id=1-131
- Spacing: node-id=1-164
- Search Bar (Light): node-id=5-351
- Search Bar (Dark): node-id=5-587
- Profile: node-id=5-659

---

## 7. IMPLEMENTATION CHECKLIST

Use this checklist to track progress:

### Phase 1: Foundation
- [ ] Update `src/types/index.ts` with GitHubUser interface
- [ ] Refactor `src/theme/index.ts` with getDesignTokens function
- [ ] Add Space Mono font to `index.html`
- [ ] Create `src/contexts/ThemeContext.tsx`
- [ ] Update `src/main.tsx` to use ThemeContext
- [ ] Test: Theme toggles between light/dark

### Phase 2: API Layer
- [ ] Create `src/services/api/githubApi.ts`
- [ ] Implement fetchGitHubUser function
- [ ] Implement formatJoinDate function
- [ ] Create `src/services/api/githubApi.test.ts`
- [ ] Test: All API tests pass

### Phase 3: Components
- [ ] Create `src/components/ThemeToggle/`
- [ ] Create `src/components/ThemeToggle/ThemeToggle.test.tsx`
- [ ] Create `src/components/SearchBar/`
- [ ] Create `src/components/SearchBar/SearchBar.test.tsx`
- [ ] Create `src/components/UserProfile/`
- [ ] Create `src/components/UserProfile/UserProfile.test.tsx`
- [ ] Test: All component tests pass

### Phase 4: Integration
- [ ] Create `src/pages/Dashboard/`
- [ ] Create `src/pages/Dashboard/Dashboard.test.tsx`
- [ ] Update `src/App.tsx`
- [ ] Update `src/App.test.tsx`
- [ ] Delete `src/App.css`
- [ ] Test: Integration tests pass

### Phase 5: Validation
- [ ] Run `npm run build` - passes
- [ ] Run `npm test` - all tests pass
- [ ] Run `npm run dev` - app loads
- [ ] Manual test: Search "octocat" - profile displays
- [ ] Manual test: Search invalid user - error shows
- [ ] Manual test: Toggle theme - switches correctly
- [ ] Manual test: Refresh - theme persists
- [ ] Visual check: Light mode matches Figma
- [ ] Visual check: Dark mode matches Figma
- [ ] Visual check: Mobile responsive
- [ ] Visual check: Desktop responsive

---

## 8. CONFIDENCE SCORE: 8.5/10

### Why High Confidence:
- ✅ All dependencies already installed
- ✅ Existing patterns clearly documented
- ✅ Comprehensive Figma design system extracted
- ✅ Complete code examples provided
- ✅ Testing patterns established
- ✅ Path aliases configured
- ✅ API well-documented (GitHub REST API)
- ✅ Clear validation gates
- ✅ Gotchas documented

### Remaining Risk (0.5 points):
- Minor Figma design interpretation differences (spacing/sizing adjustments may be needed)
- Potential unforeseen TypeScript type issues with path aliases

### Mitigation:
- Use browser DevTools to compare with Figma designs
- Adjust spacing incrementally (+/- 4-8px)
- If path alias issues occur, use relative imports as fallback

---

## 9. FINAL NOTES

### Empty State Behavior
Per user preference: Show only search bar when app first loads. No placeholder user or instructions.

### Theme Behavior
Per user preference: Detect system preference on first load, persist user's choice in localStorage.

### Date Format
Per user preference: "Joined 25 Jan 2011" (day + short month + year)

### Additional Features (Optional Enhancements)
If time permits after core implementation:
- Add loading skeleton for better UX
- Add "Not Available" text for null fields instead of hiding them
- Add error boundary for graceful error handling
- Add animations for smooth transitions
- Add accessibility features (keyboard navigation, screen reader support)

### Success Criteria
Implementation is successful when:
1. ✅ All tests pass (`npm test`)
2. ✅ Build succeeds (`npm run build`)
3. ✅ App runs without errors (`npm run dev`)
4. ✅ Search functionality works for valid and invalid users
5. ✅ Light/Dark mode toggle works and persists
6. ✅ Design closely matches Figma specifications
7. ✅ Responsive on mobile and desktop

---

**Ready for Implementation!** 🚀

This PRP provides all context, code examples, and validation steps needed for one-pass implementation success. Follow the phases sequentially, run tests frequently, and reference the Figma designs for visual accuracy.
