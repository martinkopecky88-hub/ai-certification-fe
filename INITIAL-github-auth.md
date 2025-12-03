## FEATURE:

- GitHub OAuth Login

**Features:**
- Login button ("Sign in with GitHub")
- OAuth flow
- Session management (login / logout)
- Display logged-in user:
  - Avatar a meno v navbar
  - Logout button


## EXAMPLES:

### Existing Patterns to Follow

#### Context Pattern
Follow the existing `ThemeContext` pattern (`src/contexts/ThemeContext.tsx:1-67`):
- Create `AuthContext` in `src/contexts/AuthContext.tsx`
- Use React Context with `createContext` and custom hook (similar to `useThemeMode`)
- Wrap provider in `src/main.tsx:9-15` (add after ThemeProvider)
- Store auth state in localStorage (see `THEME_STORAGE_KEY` pattern at line 13)

#### Component Structure
Follow established component pattern (see `src/components/ThemeToggle/`):
- Create `src/components/LoginButton/` directory
- Include: `LoginButton.tsx`, `LoginButton.test.tsx`, `index.ts`
- Export via index file for clean imports

#### Navbar Integration
Current navbar is in `src/pages/Dashboard/Dashboard.tsx:42-47`:
- Currently displays "devfinder" title and ThemeToggle
- Add login button/user info here
- Keep the same layout structure with `display: 'flex', justifyContent: 'space-between'`

#### API Layer Pattern
Follow existing API pattern from `src/services/api/githubApi.ts`:
- Create `src/services/api/authApi.ts`
- Use custom error class (similar to `GitHubApiError` at `src/types/index.ts:33-38`)
- Handle errors consistently with try/catch blocks

### Tests
- Follow existing test patterns in `src/components/ThemeToggle/ThemeToggle.test.tsx`
- Test OAuth flow, login/logout functionality
- Test session persistence (localStorage)
- Test navbar display changes based on auth state
- Use Vitest with React Testing Library (configured in `vitest.setup.ts`)

## DOCUMENTATION:

### Project Documentation
- See `CLAUDE.md` for:
  - Path aliases (`@components`, `@types`, etc.)
  - Theme system (use MUI theming only, no CSS files)
  - Component structure patterns
  - Testing setup with Vitest

### GitHub OAuth Documentation
- [GitHub OAuth Apps Documentation](https://docs.github.com/en/developers/apps/building-oauth-apps/authorizing-oauth-apps)
- OAuth flow: Authorization → Callback → Access Token
- Required: GitHub OAuth App credentials (Client ID, Client Secret)

### Tech Stack References
- React 19 Context API for state management
- MUI 6 components for UI (`Button`, `Avatar`, `IconButton`, etc.)
- TypeScript for type safety

## OTHER CONSIDERATIONS:

### Environment Variables
- Store OAuth credentials in `.env` file (NOT committed to git)
- Use Vite's `import.meta.env.VITE_*` pattern for environment variables
- Add `.env` to `.gitignore` if not already present

### Security
- Never expose Client Secret on frontend
- OAuth flow should go through a backend/proxy (consider implementation approach)
- Store only access token on client side (in localStorage or sessionStorage)
- Token should be included in GitHub API requests

### State Management
- Auth state should be available globally via AuthContext
- Current user data should be fetched after successful login
- Consider creating `AuthState` type in `src/types/index.ts` (similar to `SearchState` at line 41-45)

### Navbar Changes
Current navbar structure (`src/pages/Dashboard/Dashboard.tsx:42-47`):
```tsx
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Typography variant="h2" component="h1">devfinder</Typography>
  <ThemeToggle />
</Box>
```

After changes should show:
- When logged out: "devfinder" title + ThemeToggle + "Sign in with GitHub" button
- When logged in: "devfinder" title + ThemeToggle + User avatar + username + Logout button

### Styling
- Use MUI theme system exclusively (see `src/theme/index.ts` for design tokens)
- Follow existing spacing patterns (8px base unit from theme)
- Use MUI components: `Button`, `Avatar`, `Box`, `IconButton`
- Maintain responsive design (existing Container uses `maxWidth="md"`)

### API Rate Limits
- Currently using unauthenticated GitHub API (60 requests/hour)
- With OAuth token, rate limit increases to 5000 requests/hour
- Update `src/services/api/githubApi.ts` to include auth token in requests when available