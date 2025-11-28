import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@theme';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('renders search input and button', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} />
      </ThemeProvider>
    );

    expect(screen.getByPlaceholderText(/search github username/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, 'octocat');
    await userEvent.click(button);

    expect(handleSearch).toHaveBeenCalledWith('octocat');
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('calls onSearch when Enter key is pressed', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);

    await userEvent.type(input, 'octocat{Enter}');

    expect(handleSearch).toHaveBeenCalledWith('octocat');
  });

  it('trims whitespace before calling onSearch', async () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /search/i });

    await userEvent.type(input, '  octocat  ');
    await userEvent.click(button);

    expect(handleSearch).toHaveBeenCalledWith('octocat');
  });

  it('does not call onSearch with empty username', () => {
    const handleSearch = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={handleSearch} />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /search/i });

    // Button should be disabled when username is empty
    expect(button).toBeDisabled();
    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('displays error message when provided', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} error="No results" />
      </ThemeProvider>
    );

    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('disables input and button when loading', () => {
    render(
      <ThemeProvider theme={theme}>
        <SearchBar onSearch={vi.fn()} loading={true} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/search github username/i);
    const button = screen.getByRole('button', { name: /searching/i });

    expect(input).toBeDisabled();
    expect(button).toBeDisabled();
  });
});
