import { useState } from 'react';
import { Container, Box, Typography, Button } from '@mui/material';
import SearchBar from '@components/SearchBar';
import UserProfile from '@components/UserProfile';
import ThemeToggle from '@components/ThemeToggle';
import AuthButton from '@components/AuthButton';
import { useAuth } from '@/contexts/AuthContext';
import { fetchGitHubUser } from '@/services/api/githubApi';
import { GitHubUser, GitHubApiError } from '@types';

export default function PublicSearch() {
  const { accessToken, isAuthenticated } = useAuth();
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (username: string) => {
    setLoading(true);
    setError(null);
    setUser(null);

    try {
      const userData = await fetchGitHubUser(username, accessToken);
      setUser(userData);
    } catch (err: unknown) {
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
    <Container
      maxWidth="md"
      sx={{
        py: 4,
        mx: 'auto',
        width: '100%'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h2" component="h1">
          devfinder
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* Add dashboard link when authenticated */}
          {isAuthenticated && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => { window.location.pathname = '/dashboard'; }}
            >
              My Dashboard
            </Button>
          )}
          <AuthButton />
          <ThemeToggle />
        </Box>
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
