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
