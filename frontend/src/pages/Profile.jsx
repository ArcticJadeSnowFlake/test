import React, { useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Avatar, 
  Paper, 
  Grid, 
  Button, 
  Divider,
  Card,
  CardContent,
  CircularProgress,
  IconButton
} from '@mui/material';
import { 
  Edit as EditIcon,
  LocationOn as LocationIcon,
  Language as WebsiteIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import axios from 'axios';

const Profile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/profile/${id}`);
        setProfile(res.data.data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !profile) {
    return (
      <Box textAlign="center" py={10}>
        <Typography variant="h5" color="error">
          {error || 'Profile not found'}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        component={RouterLink}
        to="/"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to Profiles
      </Button>

      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4} sx={{ textAlign: 'center' }}>
            <Avatar
              src={profile.avatar}
              alt={profile.name}
              sx={{
                width: 200,
                height: 200,
                mx: 'auto',
                mb: 2,
                border: '4px solid white',
                boxShadow: 3
              }}
            >
              {profile.name.charAt(0)}
            </Avatar>
            <Button
              component={RouterLink}
              to="/profile/edit"
              variant="outlined"
              startIcon={<EditIcon />}
              sx={{ mt: 2 }}
            >
              Edit Profile
            </Button>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Typography variant="h4" component="h1" gutterBottom>
              {profile.name}
            </Typography>
            
            {profile.bio && (
              <Box mb={3}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  About
                </Typography>
                <Typography variant="body1" paragraph>
                  {profile.bio}
                </Typography>
              </Box>
            )}
            
            <Divider sx={{ my: 3 }} />
            
            <Grid container spacing={2}>
              {profile.location && (
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center">
                    <LocationIcon color="action" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      {profile.location}
                    </Typography>
                  </Box>
                </Grid>
              )}
              
              {profile.website && (
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center">
                    <WebsiteIcon color="action" sx={{ mr: 1 }} />
                    <a 
                      href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      {profile.website}
                    </a>
                  </Box>
                </Grid>
              )}
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Member since: {new Date(profile.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default Profile;
