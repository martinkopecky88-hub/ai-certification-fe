import { Card, CardContent, Avatar, Typography, Box, Link } from '@mui/material';
import { LocationOn, Link as LinkIcon } from '@mui/icons-material';
import { GitHubUser } from '@types';
import { formatJoinDate } from '@/services/api/githubApi';

interface UserProfileProps {
  user: GitHubUser;
}

export default function UserProfile({ user }: UserProfileProps) {
  return (
    <Card
      sx={{
        maxWidth: 730,
        mx: 'auto',
        p: { xs: 3, sm: 4 },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', gap: 3, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Avatar
            src={user.avatar_url}
            alt={user.name || user.login}
            sx={{
              width: { xs: 70, sm: 117 },
              height: { xs: 70, sm: 117 },
              alignSelf: { xs: 'center', sm: 'flex-start' },
            }}
          />

          <Box sx={{ flex: 1 }}>
            <Typography variant="h1" component="h1" sx={{ mb: 0.5 }}>
              {user.name || user.login}
            </Typography>

            <Typography variant="body1" color="primary" sx={{ mb: 2 }}>
              @{user.login}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {formatJoinDate(user.created_at)}
            </Typography>

            {user.bio && (
              <Typography variant="body1" sx={{ mb: 2 }}>
                {user.bio}
              </Typography>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {user.location && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOn fontSize="small" color="action" />
                  <Typography variant="body2">{user.location}</Typography>
                </Box>
              )}

              {user.blog && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinkIcon fontSize="small" color="action" />
                  <Link
                    href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                  >
                    {user.blog}
                  </Link>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            bgcolor: 'background.default',
            borderRadius: 2,
            p: 3,
            display: 'flex',
            justifyContent: 'space-around',
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1, textAlign: 'center' }}>
            <Typography variant="caption" component="div" color="text.secondary">
              Repos
            </Typography>
            <Typography variant="h2" component="div">
              {user.public_repos}
            </Typography>
          </Box>

          <Box sx={{ flex: 1, textAlign: 'center' }}>
            <Typography variant="caption" component="div" color="text.secondary">
              Followers
            </Typography>
            <Typography variant="h2" component="div">
              {user.followers}
            </Typography>
          </Box>

          <Box sx={{ flex: 1, textAlign: 'center' }}>
            <Typography variant="caption" component="div" color="text.secondary">
              Following
            </Typography>
            <Typography variant="h2" component="div">
              {user.following}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
