import { useEffect, useState, useRef } from 'react';
import { Container, Box, Typography, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { exchangeCodeForToken } from '@/services/api/authApi';
import { AuthError } from '@types';

export default function AuthCallback() {
  const { setAccessToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const hasExchanged = useRef(false);

  useEffect(() => {
    async function handleCallback() {
      // Prevent duplicate exchange (React Strict Mode calls effects twice)
      if (hasExchanged.current) {
        return;
      }
      hasExchanged.current = true;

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
