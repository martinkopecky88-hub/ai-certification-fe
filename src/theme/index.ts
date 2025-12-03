import { createTheme, ThemeOptions } from '@mui/material/styles';

export const getDesignTokens = (mode: 'light' | 'dark'): ThemeOptions => ({
  palette: {
    mode,
    primary: {
      main: '#0079FF',
      light: '#60ABFF',
    },
    error: {
      main: '#F74646',
    },
    background: {
      default: mode === 'light' ? '#F6F8FF' : '#141D2F',
      paper: mode === 'light' ? '#FFFFFF' : '#1E2A47',
    },
    text: {
      primary: mode === 'light' ? '#2B3442' : '#FFFFFF',
      secondary: mode === 'light' ? '#4B6A9B' : '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Space Mono", monospace, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
    h1: {
      fontSize: 26,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h2: {
      fontSize: 22,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0,
    },
    body1: {
      fontSize: 16,
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    body2: {
      fontSize: 15,
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    caption: {
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
  },
  spacing: 8,
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          margin: 0,
          minWidth: 320,
          minHeight: '100vh',
        },
        '#root': {
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 700,
        },
      },
    },
  },
});

// Export for backward compatibility (default to light mode)
export default createTheme(getDesignTokens('light'));
