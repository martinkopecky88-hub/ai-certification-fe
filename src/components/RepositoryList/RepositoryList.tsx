import { Box, Card, CardContent, Typography, Link, Chip } from '@mui/material';
import { Star } from '@mui/icons-material';
import { Repository } from '@types';

interface RepositoryListProps {
  repositories: Repository[];
}

export default function RepositoryList({ repositories }: RepositoryListProps) {
  // Date formatting helper
  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Handle empty state
  if (repositories.length === 0) {
    return (
      <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
        No public repositories found
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {repositories.map((repo) => (
        <Card key={repo.id}>
          <CardContent>
            {/* Repository name as link */}
            <Link
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              variant="h3"
              sx={{ textDecoration: 'none', display: 'block', mb: 1 }}
            >
              {repo.name}
            </Link>

            {/* Description - conditional render if exists */}
            {repo.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {repo.description}
              </Typography>
            )}

            {/* Metadata row: stars, language, updated date */}
            <Box sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              flexWrap: 'wrap'  // Stack on mobile
            }}>
              {/* Stars count */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Star fontSize="small" sx={{ color: 'text.secondary' }} />
                <Typography variant="body2">{repo.stargazers_count}</Typography>
              </Box>

              {/* Language - conditional render */}
              {repo.language && (
                <Chip
                  label={repo.language}
                  size="small"
                  sx={{
                    bgcolor: 'background.default',
                    color: 'text.primary'
                  }}
                />
              )}

              {/* Last updated */}
              <Typography variant="body2" color="text.secondary">
                Updated {formatDate(repo.updated_at)}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
