# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A GitHub Dashboard application with OAuth authentication built with React 19, TypeScript, and Material-UI 6. Features include public user search, protected dashboard for authenticated users, and repository browsing. Part of an AI development certification exercise tracking AI-assisted workflow.

## Tech Stack

- **React 19** with TypeScript
- **Material-UI (MUI) 6** - All styling via MUI theming system (NO separate CSS files)
- **Vite** - Build tool
- **Vitest 4.x** with jsdom - Testing framework
- **GitHub REST API** with OAuth authentication

## Common Commands

```bash
# Development (recommended - starts both servers)
npm run dev:all      # Starts OAuth proxy (port 3001) + dev server (port 3000)

# Individual servers
npm run dev          # Dev server only (port 3000)
npm run proxy        # OAuth proxy server only (port 3001)

# Testing
npm test             # Run all tests
npm test -- --watch  # Watch mode
npm test:ui          # Vitest UI
npm test:coverage    # Coverage report

# Run specific test file
npm test src/App.test.tsx

# Build & Lint
npm run build        # Production build (includes TypeScript check)
npm run preview      # Preview build (port 3002)
npm run lint         # ESLint
```

## Code Architecture

### Routing Architecture

Simple pathname-based routing in [src/App.tsx](src/App.tsx) (NO React Router):
- `/` - PublicSearch page (default/home)
- `/dashboard` - ProtectedDashboard page (requires authentication)
- `/auth/callback` - AuthCallback page (OAuth callback handler)

Navigation is done via `window.location.pathname = '/route'`. When adding new routes, update the conditional logic in App.tsx.

### Path Aliases (vite.config.ts)

Always use path aliases instead of relative imports:

```typescript
'@' → './src'
'@components' → './src/components'
'@pages' → './src/pages'
'@theme' → './src/theme'
'@types' → './src/types'
```

### Component Structure

Standard pattern for all components:
- Directory structure: `Component/Component.tsx`, `Component.test.tsx`, `index.ts`
- Export via index files for clean imports
- Co-located test files using Vitest + React Testing Library
- All components wrapped with both `<ThemeProvider>` and `<AuthProvider>` in tests

### Theme System

**Critical**: All styling MUST use MUI theming system via `sx` prop - NO separate CSS files.

- **ThemeContext** ([src/contexts/ThemeContext.tsx](src/contexts/ThemeContext.tsx)): Manages light/dark mode with localStorage persistence and system preference detection
- **Theme tokens** ([src/theme/index.ts](src/theme/index.ts)): Figma-based design tokens
  - Colors: Custom palette for light/dark modes
  - Typography: "Space Mono" font family
  - Spacing: 8px base unit
  - Border radius: 10px default

Access theme values via `theme.palette`, `theme.typography`, `theme.spacing`, etc. in component `sx` props.

**Important for tests**: Always use the custom `ThemeProvider` from `@/contexts/ThemeContext`, NOT MUI's `ThemeProvider` from `@mui/material/styles`.

### Authentication Architecture

OAuth flow with PKCE and CSRF protection:

1. **AuthContext** ([src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx))
   - Manages auth state: `user`, `accessToken`, `isAuthenticated`, `isLoading`, `error`
   - Token persistence in localStorage (key: `github_auth_token`)
   - Automatic token validation on mount using `useRef` guard to prevent duplicate calls in React Strict Mode
   - Methods: `login()`, `logout()`, `setAccessToken()`

2. **authApi** ([src/services/api/authApi.ts](src/services/api/authApi.ts))
   - `initiateOAuthFlow()`: Generates PKCE parameters, state for CSRF, redirects to GitHub
   - `exchangeCodeForToken()`: Validates state, exchanges code via proxy server
   - `fetchAuthenticatedUser()`: Gets user info from GitHub API
   - PKCE parameters stored in sessionStorage (cleared after callback)

3. **OAuth Proxy Server** (server/oauth-proxy.js)
   - Express.js server on port 3001
   - Endpoint: `/api/auth/token` (proxied by Vite: `/api/*` → `http://localhost:3001`)
   - Securely exchanges authorization code for access token (client secret never exposed to browser)
   - Configuration: `server/.env` (copy from `server/.env.example`)

### API Layer

**githubApi** ([src/services/api/githubApi.ts](src/services/api/githubApi.ts)):
- Base URL: `https://api.github.com`
- Functions:
  - `fetchGitHubUser(username, accessToken?)`: Search for a user by username
  - `getAuthenticatedUser(accessToken)`: Get currently authenticated user
  - `fetchUserRepositories(username, accessToken?)`: Get user's top 10 repositories (sorted by updated)
- Custom `GitHubApiError` class with specific handling for:
  - 404: User not found
  - 403: Rate limit exceeded
  - 401: Unauthorized (invalid/expired token)
- Rate limits: 60/hour (unauthenticated), 5000/hour (authenticated)

### Type Definitions

Centralized in [src/types/index.ts](src/types/index.ts):
- `GitHubUser`: GitHub API user response
- `Repository`: GitHub repository data (with nullable fields for description/language)
- `AuthUser`: Authenticated user subset
- `GitHubApiError`: API error class
- `AuthError`: OAuth error class
- `OAuthTokenResponse`: Token exchange response
- `AuthState`: Authentication state shape

### React Patterns

**Preventing Duplicate Effects in React 19 Strict Mode**:
Use `useRef` guards when effects should only run once:

```typescript
const hasRun = useRef(false);

useEffect(() => {
  if (hasRun.current) return;
  hasRun.current = true;

  // Effect logic here
}, []);
```

This pattern is used in AuthContext and ProtectedDashboard to prevent duplicate API calls during development.

## Environment Configuration

Required environment files:

**Frontend** (`.env`):
```env
VITE_GITHUB_CLIENT_ID=your_client_id
VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
```

**OAuth Proxy** (`server/.env`):
```env
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3001
```

**Note**: App works without OAuth (60 req/hour), but OAuth increases limit to 5000 req/hour.

## Port Configuration

- **3000**: Dev server (strictPort: true in vite.config.ts)
- **3001**: OAuth proxy server
- **3002**: Preview server

## Testing

- **Framework**: Vitest 4.x with jsdom environment
- **Setup**: `vitest.setup.ts` extends global `expect` with jest-dom matchers
- **Libraries**: `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`
- **Pattern**: Co-located test files for all components
- **Configuration**: `globals: true` in vite.config.ts provides `describe`, `it`, `expect` globally

**Test File Template**:
```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ComponentName from './ComponentName';

// Mock external APIs if needed
vi.mock('@/services/api/githubApi');

describe('ComponentName', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    render(
      <AuthProvider>
        <ThemeProvider>
          <ComponentName />
        </ThemeProvider>
      </AuthProvider>
    );

    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

**Important**: Always wrap components with BOTH `<AuthProvider>` and `<ThemeProvider>` in tests (in that order).

## AI Development Workflow

This project documents AI-assisted development for certification:

- **INITIAL.md**: Current feature requirements and specs
- **priloha-c-sablona.md**: AI workflow documentation (prompts, problems, learnings)
- **PRPs/**: Prompt-Response-Problem documentation for feature implementations

When implementing features:
1. Check INITIAL.md for current requirements
2. Reference Figma designs (links in documentation files)
3. Document significant AI interactions in priloha-c-sablona.md
4. Follow existing patterns for components, theming, testing, and authentication

## Page Structure

- **PublicSearch** ([src/pages/PublicSearch/](src/pages/PublicSearch/)): Public GitHub user search page (formerly Dashboard)
  - Available without authentication
  - Shows "My Dashboard" button when user is authenticated

- **ProtectedDashboard** ([src/pages/ProtectedDashboard/](src/pages/ProtectedDashboard/)): Protected dashboard for authenticated users
  - Requires authentication (redirects to home if not authenticated)
  - Displays user's top 10 repositories
  - Shows repository stats (stars, language, last updated)
  - Includes navigation back to PublicSearch

- **AuthCallback** ([src/pages/AuthCallback/](src/pages/AuthCallback/)): OAuth callback handler
  - Handles GitHub OAuth redirect
  - Exchanges authorization code for access token
  - Redirects to home after successful authentication

## Other Notes

- Documentation is in Slovak, code uses English
- Figma design files in `figma/` directory
- Project uses concurrently to run both dev server and OAuth proxy simultaneously
