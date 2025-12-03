import { useState, FormEvent } from 'react';
import { TextField, Button, Box, InputAdornment, Typography } from '@mui/material';
import { SearchIcon } from '@/components/icons';

interface SearchBarProps {
  onSearch: (username: string) => void;
  loading?: boolean;
  error?: string | null;
}

export default function SearchBar({ onSearch, loading = false, error = null }: SearchBarProps) {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onSearch(username.trim());
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        gap: 1,
        width: '100%',
        maxWidth: 730,
        mx: 'auto',
        bgcolor: 'background.paper',
        borderRadius: 2,
        p: 1,
        boxShadow: 1,
      }}
    >
      <TextField
        fullWidth
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Search GitHub username..."
        disabled={loading}
        variant="standard"
        InputProps={{
          disableUnderline: true,
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="primary" />
            </InputAdornment>
          ),
          endAdornment: error ? (
            <InputAdornment position="end">
              <Typography
                variant="body2"
                color="error"
                sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
              >
                {error}
              </Typography>
            </InputAdornment>
          ) : null,
        }}
        sx={{
          '& .MuiInputBase-root': {
            fontSize: 18,
            px: 1,
          },
        }}
      />
      <Button
        type="submit"
        variant="contained"
        disabled={loading || !username.trim()}
        sx={{
          minWidth: 100,
          px: 3,
          '&.Mui-disabled': {
            bgcolor: '#60abff',
            color: '#ffffff',
          }
        }}
      >
        {loading ? 'Searching...' : 'Search'}
      </Button>
    </Box>
  );
}
