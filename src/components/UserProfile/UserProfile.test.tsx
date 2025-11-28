import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@theme';
import UserProfile from './UserProfile';
import { GitHubUser } from '@types';

const mockUser: GitHubUser = {
  login: 'octocat',
  id: 583231,
  avatar_url: 'https://avatars.githubusercontent.com/u/583231',
  name: 'The Octocat',
  bio: 'GitHub mascot and coolest cat around',
  location: 'San Francisco',
  blog: 'https://github.blog',
  public_repos: 8,
  followers: 1000,
  following: 5,
  created_at: '2011-01-25T18:44:36Z',
};

describe('UserProfile', () => {
  it('renders user information', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('The Octocat')).toBeInTheDocument();
    expect(screen.getByText('@octocat')).toBeInTheDocument();
    expect(screen.getByText('GitHub mascot and coolest cat around')).toBeInTheDocument();
    expect(screen.getByText('San Francisco')).toBeInTheDocument();
    expect(screen.getByText('https://github.blog')).toBeInTheDocument();
  });

  it('renders user stats', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('Repos')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();

    expect(screen.getByText('Followers')).toBeInTheDocument();
    expect(screen.getByText('1000')).toBeInTheDocument();

    expect(screen.getByText('Following')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('formats join date correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    expect(screen.getByText('Joined 25 Jan 2011')).toBeInTheDocument();
  });

  it('displays avatar with correct src and alt', () => {
    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={mockUser} />
      </ThemeProvider>
    );

    const avatar = screen.getByAltText('The Octocat');
    expect(avatar).toHaveAttribute('src', 'https://avatars.githubusercontent.com/u/583231');
  });

  it('handles null name gracefully', () => {
    const userWithoutName = { ...mockUser, name: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutName} />
      </ThemeProvider>
    );

    expect(screen.getByText('octocat')).toBeInTheDocument();
    expect(screen.getByText('@octocat')).toBeInTheDocument();
  });

  it('handles null bio gracefully', () => {
    const userWithoutBio = { ...mockUser, bio: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutBio} />
      </ThemeProvider>
    );

    expect(screen.queryByText('GitHub mascot and coolest cat around')).not.toBeInTheDocument();
  });

  it('handles null location gracefully', () => {
    const userWithoutLocation = { ...mockUser, location: null };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutLocation} />
      </ThemeProvider>
    );

    expect(screen.queryByText('San Francisco')).not.toBeInTheDocument();
  });

  it('handles empty blog gracefully', () => {
    const userWithoutBlog = { ...mockUser, blog: '' };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithoutBlog} />
      </ThemeProvider>
    );

    expect(screen.queryByText('https://github.blog')).not.toBeInTheDocument();
  });

  it('adds https:// to blog URLs without protocol', () => {
    const userWithPlainBlog = { ...mockUser, blog: 'example.com' };

    render(
      <ThemeProvider theme={theme}>
        <UserProfile user={userWithPlainBlog} />
      </ThemeProvider>
    );

    const link = screen.getByText('example.com') as HTMLAnchorElement;
    expect(link).toHaveAttribute('href', 'https://example.com');
  });
});
