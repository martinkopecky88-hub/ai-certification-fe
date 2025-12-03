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
