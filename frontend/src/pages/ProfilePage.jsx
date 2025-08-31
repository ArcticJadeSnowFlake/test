import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Avatar, 
  Paper, 
  Button, 
  Divider, 
  Grid, 
  IconButton, 
  Chip,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { 
  Edit as EditIcon, 
  ArrowBack as ArrowBackIcon,
  LocationOn,
  Language,
  Email,
  Person,
  Work,
  CalendarToday,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBoundary from '../components/ErrorBoundary';
import { DEFAULT_AVATAR } from '../utils/config';

const ProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuth();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const isCurrentUser = user && profile && user._id === profile._id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await profileApi.getById(id);
        setProfile(data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProfile();
    }
  }, [id]);

  const handleEditProfile = () => {
    navigate('/edit-profile');
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 8 }}>
        <LoadingSpinner size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          textAlign: 'center',
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.error.light}`,
          borderRadius: 2,
          maxWidth: 800,
          mx: 'auto',
          my: 4,
        }}
      >
        <Typography variant="h6" color="error" gutterBottom>
          Error Loading Profile
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          {error}
        </Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Paper>
    );
  }

  if (!profile) {
    return (
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          textAlign: 'center',
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 2,
          maxWidth: 800,
          mx: 'auto',
          my: 4,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Profile Not Found
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          The requested profile could not be found.
        </Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Paper>
    );
  }

  // Format the creation date
  const formattedDate = new Date(profile.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ErrorBoundary>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, md: 3 } }}>
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
          <IconButton 
            onClick={handleBack}
            color="primary"
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            {profile.name}'s Profile
          </Typography>
          
          {isCurrentUser && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<EditIcon />}
              onClick={handleEditProfile}
              sx={{ ml: 'auto' }}
            >
              Edit Profile
            </Button>
          )}
        </Box>

        <Paper 
          elevation={0}
          sx={{
            p: { xs: 2, md: 4 },
            mb: 4,
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Grid container spacing={4}>
            {/* Left Column - Avatar and Basic Info */}
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Avatar
                  src={profile.avatar || DEFAULT_AVATAR}
                  alt={profile.name}
                  sx={{
                    width: 200,
                    height: 200,
                    mx: 'auto',
                    mb: 3,
                    border: `4px solid ${theme.palette.primary.main}`,
                  }}
                />

                {profile.role && (
                  <Chip
                    label={profile.role}
                    color="primary"
                    variant="outlined"
                    size="medium"
                    sx={{ mb: 2 }}
                  />
                )}

                <Box sx={{ textAlign: 'left', mt: 3 }}>
                  <InfoItem 
                    icon={<Person color="action" />} 
                    label="Name" 
                    value={profile.name} 
                  />
                  
                  {profile.email && (
                    <InfoItem 
                      icon={<Email color="action" />} 
                      label="Email" 
                      value={profile.email} 
                      isLink
                      href={`mailto:${profile.email}`}
                    />
                  )}
                  
                  {profile.location && (
                    <InfoItem 
                      icon={<LocationOn color="action" />} 
                      label="Location" 
                      value={profile.location} 
                    />
                  )}
                  
                  {profile.website && (
                    <InfoItem 
                      icon={<Language color="action" />} 
                      label="Website" 
                      value={profile.website.replace(/^https?:\/\//, '')} 
                      isLink
                      href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                    />
                  )}
                  
                  <InfoItem 
                    icon={<CalendarToday color="action" />} 
                    label="Member since" 
                    value={formattedDate} 
                  />
                </Box>
              </Box>
            </Grid>

            {/* Right Column - Bio and Additional Info */}
            <Grid item xs={12} md={8}>
              {profile.bio && (
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h6" gutterBottom>
                    About Me
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="text.secondary"
                    sx={{ whiteSpace: 'pre-line' }}
                  >
                    {profile.bio}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              {/* Add more sections here for additional profile information */}
              {/* For example: Skills, Experience, Education, etc. */}
              
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </ErrorBoundary>
  );
};

// Helper component for consistent info display
const InfoItem = ({ icon, label, value, isLink = false, href = '#' }) => (
  <Box sx={{ display: 'flex', mb: 2, alignItems: 'flex-start' }}>
    <Box sx={{ color: 'text.secondary', mr: 2, mt: 0.5 }}>
      {icon}
    </Box>
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      {isLink ? (
        <Typography 
          component="a" 
          href={href} 
          target="_blank" 
          rel="noopener noreferrer"
          sx={{
            display: 'block',
            color: 'primary.main',
            textDecoration: 'none',
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          {value}
        </Typography>
      ) : (
        <Typography variant="body1">
          {value}
        </Typography>
      )}
    </Box>
  </Box>
);

export default ProfilePage;
