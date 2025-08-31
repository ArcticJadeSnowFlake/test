import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { 
  Card, 
  CardActionArea, 
  CardContent, 
  CardMedia, 
  Typography, 
  Box, 
  Chip, 
  Avatar,
  useTheme,
} from '@mui/material';
import { LocationOn, Language, Email } from '@mui/icons-material';
import { DEFAULT_AVATAR } from '../utils/config';

const ProfileCard = ({ profile }) => {
  const theme = useTheme();
  const { 
    _id, 
    name, 
    avatar, 
    bio, 
    location, 
    website, 
    email,
    role,
    createdAt
  } = profile;

  // Format the creation date
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[4],
        },
      }}
    >
      <CardActionArea 
        component={RouterLink} 
        to={`/profile/${_id}`}
        sx={{ 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          textAlign: 'left',
          p: 2,
        }}
      >
        {/* Avatar and Name Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar 
            src={avatar || DEFAULT_AVATAR} 
            alt={name}
            sx={{ 
              width: 80, 
              height: 80,
              mr: 2,
              border: `2px solid ${theme.palette.primary.main}`,
            }}
          />
          <Box>
            <Typography variant="h6" component="h3" noWrap>
              {name}
            </Typography>
            {role && (
              <Chip 
                label={role}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ mt: 0.5 }}
              />
            )}
          </Box>
        </Box>

        {/* Bio Section */}
        {bio && (
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              mb: 2,
              minHeight: '4.5em', // Approx 3 lines of text
            }}
          >
            {bio}
          </Typography>
        )}

        {/* Info Icons */}
        <Box sx={{ mt: 'auto', pt: 1 }}>
          {location && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <LocationOn 
                fontSize="small" 
                color="action" 
                sx={{ mr: 1, color: theme.palette.text.secondary }}
              />
              <Typography variant="caption" color="text.secondary">
                {location}
              </Typography>
            </Box>
          )}
          
          {website && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Language 
                fontSize="small" 
                color="action" 
                sx={{ mr: 1, color: theme.palette.text.secondary }}
              />
              <Typography 
                variant="caption" 
                color="primary"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {website.replace(/^https?:\/\//, '')}
              </Typography>
            </Box>
          )}
          
          {email && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Email 
                fontSize="small" 
                color="action" 
                sx={{ mr: 1, color: theme.palette.text.secondary }}
              />
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {email}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Member Since */}
        <Box sx={{ mt: 2, pt: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Typography 
            variant="caption" 
            color="text.disabled"
            sx={{ fontStyle: 'italic' }}
          >
            Member since {formattedDate}
          </Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
};

export default ProfileCard;
