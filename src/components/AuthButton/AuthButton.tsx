import { Button, Avatar, Box, Typography, CircularProgress } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthButton() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CircularProgress size={20} />
        <Typography variant="body2">Loading...</Typography>
      </Box>
    );
  }

  if (isAuthenticated && user) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          src={user.avatar_url}
          alt={user.login}
          sx={{ width: 32, height: 32 }}
        />
        <Typography variant="body1">{user.login}</Typography>
        <Button
          variant="outlined"
          onClick={logout}
          size="small"
        >
          Logout
        </Button>
      </Box>
    );
  }

  return (
    <Button
      variant="contained"
      onClick={login}
    >
      Sign in with GitHub
    </Button>
  );
}
