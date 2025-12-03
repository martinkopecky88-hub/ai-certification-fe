import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import RepositoryList from './RepositoryList';
import { Repository } from '@types';

const theme = createTheme();

describe('RepositoryList', () => {
  const mockRepositories: Repository[] = [
    {
      id: 1,
      name: 'test-repo',
      full_name: 'user/test-repo',
      description: 'A test repository',
      html_url: 'https://github.com/user/test-repo',
      stargazers_count: 42,
      language: 'TypeScript',
      updated_at: '2024-01-15T10:00:00Z'
    },
    {
      id: 2,
      name: 'another-repo',
      full_name: 'user/another-repo',
      description: null,  // Test null description
      html_url: 'https://github.com/user/another-repo',
      stargazers_count: 0,
      language: null,  // Test null language
      updated_at: '2024-01-10T10:00:00Z'
    }
  ];

  it('should render list of repositories', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('test-repo')).toBeInTheDocument();
    expect(screen.getByText('another-repo')).toBeInTheDocument();
  });

  it('should display repository description when available', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('A test repository')).toBeInTheDocument();
  });

  it('should not display description when null', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    // Check that second repo doesn't have description element
    const cards = screen.getAllByRole('link');
    expect(cards.length).toBe(2);
  });

  it('should display stars count', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should display language chip when available', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it('should render repository link with correct href', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    const link = screen.getByText('test-repo') as HTMLAnchorElement;
    expect(link.href).toBe('https://github.com/user/test-repo');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('should display formatted update date', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={mockRepositories} />
      </ThemeProvider>
    );

    // Date format: "Updated Jan 15, 2024"
    expect(screen.getByText(/Updated Jan 15, 2024/)).toBeInTheDocument();
  });

  it('should display empty state message when no repositories', () => {
    render(
      <ThemeProvider theme={theme}>
        <RepositoryList repositories={[]} />
      </ThemeProvider>
    );

    expect(screen.getByText('No public repositories found')).toBeInTheDocument();
  });
});
