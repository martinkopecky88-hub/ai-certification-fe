// server/oauth-proxy.js
// Local OAuth proxy server for development
// Replaces Vercel serverless function for local development

// Import dependencies
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config({ path: './server/.env' });

// GitHub OAuth endpoints
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';

// Create Express app
const app = express();

// Configure CORS - allow requests from Vite dev server
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

// Parse JSON request bodies
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'OAuth proxy server is running' });
});

// OAuth token exchange endpoint
// This replaces the Vercel serverless function
app.post('/api/auth/token', async (req, res) => {
  console.log('[OAuth Proxy] Token exchange request received');

  // Extract code and code_verifier from request body
  const { code, code_verifier } = req.body;

  // Validate input
  if (!code || !code_verifier) {
    console.error('[OAuth Proxy] Missing required parameters');
    return res.status(400).json({
      error: 'Missing code or code_verifier'
    });
  }

  // Get credentials from environment (NOT exposed to client)
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const redirectUri = process.env.GITHUB_REDIRECT_URI;

  // Validate environment configuration
  if (!clientId || !clientSecret || !redirectUri) {
    console.error('[OAuth Proxy] Missing GitHub OAuth configuration');
    console.error('Required env vars: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_REDIRECT_URI');
    return res.status(500).json({
      error: 'Server configuration error'
    });
  }

  try {
    // Exchange authorization code for access token with GitHub
    console.log('[OAuth Proxy] Exchanging code with GitHub...');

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

    // Check for GitHub OAuth errors
    if (data.error) {
      console.error('[OAuth Proxy] GitHub OAuth error:', data.error_description || data.error);
      return res.status(400).json({
        error: data.error_description || data.error
      });
    }

    // Success - return access token to client
    console.log('[OAuth Proxy] Token exchange successful');
    return res.status(200).json({
      access_token: data.access_token,
      token_type: data.token_type,
      scope: data.scope,
    });

  } catch (error) {
    // Network or other errors
    console.error('[OAuth Proxy] Token exchange error:', error);
    return res.status(500).json({
      error: 'Failed to exchange code for token'
    });
  }
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Start server
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.listen(PORT, () => {
  console.log('=====================================');
  console.log('OAuth Proxy Server');
  console.log('=====================================');
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`Server running on: http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`OAuth endpoint: http://localhost:${PORT}/api/auth/token`);
  console.log('=====================================');

  // Verify configuration
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
    console.warn('⚠️  WARNING: GitHub OAuth credentials not configured');
    console.warn('⚠️  Copy server/.env.example to server/.env and add your credentials');
  } else {
    console.log('✓ GitHub OAuth credentials configured');
  }

  console.log('\nReady to handle OAuth requests!');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully');
  process.exit(0);
});
