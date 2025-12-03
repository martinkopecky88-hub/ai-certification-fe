## FEATURE:

- Zmen sposob serverless funkcie pre OAuth token exchange

**Features:**
- Vymas Vercel serverless funkciu (`api/auth/token.ts`)
- Pouzi: Local proxy for development - Run simple Node.js proxy locally during development
- Zachovaj vsetku existujucu funkcionalitu (OAuth flow, PKCE, CSRF protection)

## CODEBASE CONTEXT:

### Current OAuth Implementation

**OAuth Flow Overview:**
1. User clicks "Sign in with GitHub" → calls `initiateOAuthFlow()` (`src/services/api/authApi.ts:30-63`)
2. Redirect to GitHub authorization page with PKCE challenge
3. GitHub redirects back to `/auth/callback` with code
4. `AuthCallback` component (`src/pages/AuthCallback/AuthCallback.tsx`) exchanges code for token
5. Token exchange happens via Vercel serverless function (`api/auth/token.ts:6-66`)
6. Token stored in localStorage, user info fetched

**Files Involved in OAuth:**

1. **Frontend OAuth API** - `src/services/api/authApi.ts` (154 lines)
   - Line 30-63: `initiateOAuthFlow()` - Generates PKCE params, redirects to GitHub
   - Line 66-115: `exchangeCodeForToken()` - Calls `/api/auth/token` endpoint
   - Line 118-143: `fetchAuthenticatedUser()` - Gets user info with token
   - Uses PKCE (code_verifier + code_challenge) for security
   - Uses state parameter for CSRF protection
   - Stores verifier in sessionStorage

2. **Serverless Function** - `api/auth/token.ts` (67 lines) ⚠️ THIS NEEDS TO BE REPLACED
   - Line 6-66: Handles POST requests
   - Exchanges authorization code for access token
   - Uses environment variables: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_REDIRECT_URI`
   - Returns: `{ access_token, token_type, scope }`
   - **Problem:** Requires Vercel deployment, adds complexity

3. **OAuth Callback Page** - `src/pages/AuthCallback/AuthCallback.tsx` (83 lines)
   - Line 12-49: Parses URL params (code, state)
   - Line 31: Calls `exchangeCodeForToken(code, state)`
   - Line 34: Sets token in AuthContext
   - Line 37-39: Redirects to home after success

4. **Auth Context** - `src/contexts/AuthContext.tsx` (104 lines)
   - Line 13: Token storage key: `'github_auth_token'`
   - Line 24: Initializes token from localStorage
   - Line 38-64: Validates token on mount (fetches user to verify)
   - Line 67-70: `login()` - calls `initiateOAuthFlow()`
   - Line 72-76: `logout()` - clears token and user

5. **Vercel Configuration** - `vercel.json` (7 lines)
   - Configures serverless functions runtime
   - Maps `api/**/*.ts` to `@vercel/node@3`

### Current Environment Variables

**Frontend (.env.example):**
```
VITE_GITHUB_CLIENT_ID=
VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
```

**Backend (Vercel environment):**
```
GITHUB_CLIENT_ID=your_actual_client_id
GITHUB_CLIENT_SECRET=your_actual_client_secret
GITHUB_REDIRECT_URI=https://yourdomain.com/auth/callback
```

### Security Features Currently Implemented

1. **PKCE (Proof Key for Code Exchange)** - `authApi.ts:7-27`
   - `generateRandomString()` - Creates 128-char verifier
   - `generateCodeChallenge()` - SHA-256 hash of verifier
   - Prevents authorization code interception

2. **CSRF Protection** - `authApi.ts:43-47, 68-73`
   - Random state parameter generated
   - Stored in sessionStorage
   - Validated on callback

3. **Token Validation** - `AuthContext.tsx:38-64`
   - Fetches user on mount to validate token
   - Clears invalid tokens automatically

## EXAMPLES:

### What to Change

#### 1. Replace Serverless Function with Local Proxy

**Current Implementation:**
- File: `api/auth/token.ts` (Vercel serverless function)
- Endpoint: `/api/auth/token` (POST)
- Called from: `src/services/api/authApi.ts:82-91`

**Target Implementation:**
- Create: Local Node.js server (e.g., `server/oauth-proxy.js` or similar)
- Run alongside Vite dev server (port 3001 or configurable)
- Handle same endpoint: `/api/auth/token` (POST)
- Can be started with `npm run proxy` or similar script

#### 2. Example Local Proxy Structure

```javascript
// Example: server/oauth-proxy.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/auth/token', async (req, res) => {
  const { code, code_verifier } = req.body;
  // Same logic as current api/auth/token.ts
  // Exchange code for token with GitHub
  // Return access token
});

app.listen(3001, () => console.log('OAuth proxy running on port 3001'));
```

#### 3. Update Frontend to Call Local Proxy

**Current:** `src/services/api/authApi.ts:82`
```typescript
const response = await fetch('/api/auth/token', {
  method: 'POST',
  // ...
});
```

**Target:**
```typescript
const PROXY_URL = import.meta.env.VITE_OAUTH_PROXY_URL || 'http://localhost:3001';
const response = await fetch(`${PROXY_URL}/api/auth/token`, {
  method: 'POST',
  // ...
});
```

### Existing Patterns to Follow

#### API Error Handling Pattern
Follow pattern from `src/services/api/githubApi.ts:9-39`:
- Use try/catch blocks
- Custom error classes (see `AuthError` in `src/types/index.ts:65-70`)
- Specific error handling for different status codes
- Network error fallback

#### Environment Variables Pattern
Follow pattern from `.env.example`:
- Use `VITE_` prefix for client-side variables
- Add new variable: `VITE_OAUTH_PROXY_URL`
- Update `src/vite-env.d.ts` for TypeScript support

#### Testing Pattern
Follow pattern from `src/services/api/authApi.test.ts`:
- Mock fetch calls with `vi.stubGlobal('fetch', vi.fn())`
- Test success and error cases
- Clean up with `vi.restoreAllMocks()` in `afterEach`

## DOCUMENTATION:

### Project Documentation
- `CLAUDE.md` - Project overview, tech stack, common commands
- Path aliases configured in `vite.config.ts`: `@`, `@components`, `@types`, etc.
- Testing with Vitest (setup in `vitest.setup.ts`)

### Related PRPs
- `PRPs/github-oauth-login.md` - Complete OAuth implementation PRP (2145 lines)
  - Contains detailed implementation blueprint
  - Security implementation details
  - Testing strategies
  - Common pitfalls and solutions

### GitHub OAuth Documentation
- [GitHub OAuth Apps](https://docs.github.com/en/developers/apps/building-oauth-apps/authorizing-oauth-apps)
- OAuth flow: Authorization → Callback → Token Exchange
- Token exchange requires client_secret (must be server-side)

### Express.js for Proxy
- [Express.js Official Docs](https://expressjs.com/)
- [CORS middleware](https://www.npmjs.com/package/cors)
- Simple server setup for development

## OTHER CONSIDERATIONS:

### Why Change from Vercel to Local Proxy?

**Current Problems with Vercel:**
1. Requires Vercel account and deployment
2. Adds complexity for local development
3. Need to configure environment variables in Vercel dashboard
4. Vercel CLI (`vercel dev`) required for local testing

**Benefits of Local Proxy:**
1. Simpler local development workflow
2. No external dependencies (Vercel)
3. Standard Node.js/Express setup
4. Easier to debug and modify
5. Can be run with simple `npm run proxy` command

### What Should NOT Change

**Keep All Existing:**
- ✅ PKCE implementation (`authApi.ts:7-27`)
- ✅ CSRF protection (state parameter)
- ✅ Token validation in AuthContext
- ✅ Session persistence (localStorage)
- ✅ All UI components (`AuthButton`, `AuthCallback`)
- ✅ All tests (update only if endpoint changes)
- ✅ Security measures
- ✅ Error handling

**Only Change:**
- ❌ `api/auth/token.ts` - Delete Vercel function
- ❌ `vercel.json` - Remove or update
- ✅ Create local proxy server
- ✅ Update `authApi.ts:82` to call local proxy
- ✅ Add `VITE_OAUTH_PROXY_URL` to environment variables
- ✅ Update package.json with proxy start script

### Environment Variables to Add

**`.env` and `.env.example`:**
```bash
# Existing
VITE_GITHUB_CLIENT_ID=
VITE_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback

# New
VITE_OAUTH_PROXY_URL=http://localhost:3001
```

**Proxy server environment (e.g., `server/.env`):**
```bash
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3001
```

### Development Workflow Changes

**Current:**
```bash
# Terminal 1
vercel dev  # Runs both Vite and serverless functions on port 3000
```

**Target:**
```bash
# Terminal 1
npm run proxy  # Start OAuth proxy on port 3001

# Terminal 2
npm run dev    # Start Vite dev server on port 3000
```

### File Structure Changes

**Remove:**
```
api/
  auth/
    token.ts          ❌ Delete (Vercel function)
vercel.json           ❌ Delete or keep for future use
```

**Add:**
```
server/
  oauth-proxy.js      ✅ New local proxy server
  .env               ✅ Proxy environment variables (not committed)
  .env.example       ✅ Proxy env template (committed)
  package.json       ✅ Proxy dependencies (express, cors, dotenv)
```

### Package.json Updates

**Add to scripts:**
```json
{
  "scripts": {
    "dev": "vite",
    "proxy": "node server/oauth-proxy.js",
    "dev:all": "concurrently \"npm run proxy\" \"npm run dev\""
  }
}
```

**Add dev dependencies (if using concurrently):**
```json
{
  "devDependencies": {
    "concurrently": "^9.0.0"
  }
}
```

### Testing Considerations

**Tests that may need updates:**
- `src/services/api/authApi.test.ts` - Update if endpoint URL changes
- All other tests should work unchanged (they mock fetch)

**What to test:**
- ✅ Proxy server responds to POST `/api/auth/token`
- ✅ Proxy correctly exchanges code for token with GitHub
- ✅ Frontend can call proxy and receive token
- ✅ All existing OAuth flow tests still pass
- ✅ Error handling works (invalid code, network errors)

### Production Deployment Considerations

**Note:** This change optimizes for local development. For production:
- Consider deploying proxy server separately (e.g., on same domain)
- Or keep Vercel serverless function for production only
- Update `VITE_OAUTH_PROXY_URL` based on environment (dev vs prod)

### Security Notes

**Important:**
- ⚠️ Proxy server must NOT be exposed to public internet without proper security
- ⚠️ Keep `GITHUB_CLIENT_SECRET` in proxy server environment only
- ⚠️ Never expose client secret on frontend (no `VITE_` prefix)
- ⚠️ Use CORS properly to only allow requests from your frontend
- ⚠️ Consider adding rate limiting to proxy endpoints

### Success Criteria

After implementation:
- ✅ Can run local development without Vercel CLI
- ✅ OAuth flow works exactly as before
- ✅ All existing tests pass
- ✅ Proxy server starts with simple command
- ✅ Frontend connects to proxy successfully
- ✅ Token exchange works
- ✅ User can login and logout
- ✅ Session persists across refresh
- ✅ No security regressions

### References to Current Implementation

**Key Files to Review:**
1. `src/services/api/authApi.ts` - OAuth functions (154 lines)
2. `api/auth/token.ts` - Current Vercel function to replace (67 lines)
3. `src/contexts/AuthContext.tsx` - Auth state management (104 lines)
4. `src/pages/AuthCallback/AuthCallback.tsx` - Callback handler (83 lines)
5. `PRPs/github-oauth-login.md` - Full implementation PRP (2145 lines)

**Line Numbers for Quick Reference:**
- `authApi.ts:82-91` - Where `/api/auth/token` is called
- `authApi.ts:30-63` - OAuth flow initiation
- `authApi.ts:66-115` - Token exchange logic
- `api/auth/token.ts:6-66` - Current serverless function implementation
- `AuthCallback.tsx:12-49` - Callback handling logic
