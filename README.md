# GitHub User Search App

A modern GitHub user search application built with React 19 and TypeScript, featuring a clean Material-UI design with dark/light theme support, OAuth authentication, and a protected dashboard for authenticated users.

## Features

- **GitHub OAuth Authentication** - Secure login with PKCE and CSRF protection
- **Public Search** - Search GitHub users by username without authentication
- **Protected Dashboard** - View your top 10 repositories when authenticated
  - Repository stats (stars, language, last updated)
  - Direct links to repositories on GitHub
- **User Profile Display** - Detailed user information with avatar, bio, location, and stats
- **Dark/Light Theme** - Toggle with system preference detection and localStorage persistence
- **Responsive Design** - Mobile and desktop optimized
- **Comprehensive Error Handling** - User-friendly error messages
- **Secure Token Management** - OAuth tokens stored in localStorage

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Material-UI (MUI) 6** - Component library and theming
- **Vite** - Build tool and dev server
- **Vitest 4.x** - Testing framework with jsdom
- **GitHub REST API** - User data and repository fetching

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-certification-fe
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Frontend configuration
cp .env.example .env
# Edit .env and add your GitHub OAuth Client ID

# OAuth Proxy Server configuration (required for OAuth functionality)
cp server/.env.example server/.env
# Edit server/.env and add your GitHub OAuth credentials:
# GITHUB_CLIENT_ID=your_client_id_here
# GITHUB_CLIENT_SECRET=your_client_secret_here
```

**Note:** The app works without OAuth configuration, but with limited API rate (60 requests/hour). With OAuth, you get 5,000 requests/hour.

4. Start the development server:
```bash
# Option 1: Start both servers with one command (recommended)
npm run dev:all

# Option 2: Start servers separately
# Terminal 1: OAuth proxy server
npm run proxy

# Terminal 2: Vite dev server
npm run dev
```

The application will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start Vite development server on port 3000
- `npm run proxy` - Start OAuth proxy server on port 3001
- `npm run dev:all` - Start both servers simultaneously (recommended)
- `npm run build` - Build for production
- `npm run preview` - Preview production build (port 3002)
- `npm test` - Run tests
- `npm test -- --watch` - Run tests in watch mode
- `npm run lint` - Run ESLint

## GitHub OAuth Setup

To enable GitHub authentication and increase API rate limits:

### 1. Create a GitHub OAuth App

1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Click "New OAuth App"
3. Fill in the application details:
   - **Application name:** GitHub User Search (or your preferred name)
   - **Homepage URL:** `http://localhost:3000` (for development)
   - **Authorization callback URL:** `http://localhost:3000/auth/callback`
4. Click "Register application"
5. Copy the **Client ID**
6. Generate a new **Client Secret** and copy it

### 2. Configure Environment Variables

**Frontend configuration** - Create `.env` in project root:

```env
VITE_GITHUB_CLIENT_ID=your_client_id_here
VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
```

**OAuth Proxy Server configuration** - Create `server/.env`:

```env
GITHUB_CLIENT_ID=your_client_id_here
GITHUB_CLIENT_SECRET=your_client_secret_here
GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3001
```

**Important:** The OAuth proxy server (`server/oauth-proxy.js`) securely exchanges the authorization code for an access token without exposing the client secret to the browser.

## Project Structure

```
src/
├── components/             # Reusable UI components
│   ├── AuthButton/        # OAuth login/logout button
│   ├── RepositoryList/    # Repository list with stats
│   ├── SearchBar/         # Search input component
│   ├── ThemeToggle/       # Dark/light theme toggle
│   └── UserProfile/       # User profile display
├── contexts/              # React contexts
│   ├── AuthContext.tsx    # Authentication state management
│   └── ThemeContext.tsx   # Theme management
├── pages/                 # Page components
│   ├── AuthCallback/      # OAuth callback handler
│   ├── ProtectedDashboard/ # Protected dashboard with repositories
│   └── PublicSearch/      # Public search page (home)
├── services/              # API and external services
│   └── api/              # GitHub API integration
│       ├── authApi.ts     # OAuth flow functions
│       └── githubApi.ts   # GitHub REST API (users & repos)
├── theme/                 # MUI theme configuration
├── types/                 # TypeScript type definitions
├── App.tsx                # Root component with simple routing
└── main.tsx              # Application entry point
server/
├── oauth-proxy.js         # Local OAuth proxy server (Express.js)
├── .env.example           # Server environment variables template
└── .gitignore             # Server-specific git ignores
```

## Application Architecture

### Routing
Simple pathname-based routing (no React Router):
- `/` - PublicSearch (home page, public user search)
- `/dashboard` - ProtectedDashboard (requires authentication)
- `/auth/callback` - OAuth callback handler

### Theme System
Material-UI theming with Figma-based design tokens:
- Theme mode persisted in localStorage
- Falls back to system preference if no saved preference
- All styling via MUI `sx` prop (no separate CSS files)
- Custom colors, typography (Space Mono), spacing (8px base), and border radius (10px)

## API Usage

The app uses the GitHub REST API:
- **User search:** `GET https://api.github.com/users/{username}`
- **Authenticated user:** `GET https://api.github.com/user` (with OAuth token)
- **User repositories:** `GET https://api.github.com/users/{username}/repos` (top 10, sorted by updated)

### Rate Limits
- **Without authentication:** 60 requests per hour
- **With OAuth authentication:** 5,000 requests per hour

### Authentication Flow
1. User clicks "Login with GitHub" button
2. App redirects to GitHub OAuth authorization page
3. User approves access (scope: `user` - basic profile info)
4. GitHub redirects back to `/auth/callback` with authorization code
5. App exchanges code for access token via local OAuth proxy server
6. Token is stored in localStorage and used for subsequent API requests
7. User can log out at any time to clear the token

### Security Features
- **PKCE (Proof Key for Code Exchange):** Protects against authorization code interception
- **CSRF Protection:** State parameter validation prevents cross-site request forgery
- **Secure token exchange:** Client secret never exposed to browser (handled by local proxy server)
- **Vite Proxy:** Frontend requests to `/api/*` are automatically proxied to OAuth server

## Testing

Comprehensive test coverage using Vitest 4.x and React Testing Library:

- **Unit tests:** API functions (githubApi, authApi), utility functions
- **Component tests:** All UI components with user interaction scenarios
- **Integration tests:** OAuth flow, authentication state management
- **Page tests:** PublicSearch, ProtectedDashboard, AuthCallback

Run tests:
```bash
npm test                    # Run all tests
npm test -- --watch         # Watch mode
npm test:ui                 # Vitest UI
npm test:coverage           # Coverage report
npm test src/App.test.tsx   # Run specific test file
```

Test coverage includes:
- GitHub API integration (users and repositories, authenticated/unauthenticated)
- OAuth authentication flow with PKCE and CSRF protection
- Theme switching and localStorage persistence
- User search functionality with error handling
- Protected routes and authentication guards
- Repository display with stats

## Development Notes

This project is part of an AI development certification exercise, tracking AI-assisted development workflow:

- **CLAUDE.md** - Guidance for Claude Code when working in this repository
- **ai-workflow-documentation.md** - Complete AI workflow documentation (prompts, problems, learnings)
- **PRPs/** - Prompt-Response-Problem documentation for each feature implementation
- **INITIAL.md** - Feature requirements and specifications

### Development with Claude Code
The project was built using Claude Code with the following workflow:
1. Create INITIAL.md with feature requirements
2. Run `/enhance-initial` to improve the prompt
3. Run `/generate-prp` in plan mode to create implementation plan
4. Run `/execute-prp` to implement the feature
5. Validate with `npm run build` and `npm test`

See `ai-workflow-documentation.md` for detailed insights and lessons learned.

## License

This project is for educational purposes.
