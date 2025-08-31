import React, { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  CardMedia, 
  Grid, 
  Container,
  Button,
  Avatar,
  CardActions,
  CircularProgress
} from '@mui/material';
import { Person } from '@mui/icons-material';
import axios from 'axios';

const Home = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/profile');
        // Only show profiles of users who have completed their profiles
        const completedProfiles = res.data.data.filter(profile => profile.isProfileComplete);
        setProfiles(completedProfiles);
      } catch (err) {
        console.error('Error fetching profiles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography component="h1" variant="h4">
          User Profiles
        </Typography>
      </Box>

      {profiles.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Person sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No profiles found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Be the first to create a profile!
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={4}>
          {profiles.map((profile) => (
            <Grid item key={profile._id} xs={12} sm={6} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ position: 'relative', pt: '56.25%' }}>
                  <CardMedia
                    component="div"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      left: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <Box
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      height="100%"
                    >
                      <Avatar
                        src={profile.avatar}
                        alt={profile.name}
                        sx={{ 
                          width: 100, 
                          height: 100,
                          border: '4px solid white',
                          boxShadow: 1
                        }}
                      >
                        {profile.name.charAt(0)}
                      </Avatar>
                    </Box>
                  </CardMedia>
                </Box>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h5" component="h2" align="center">
                    {profile.name}
                  </Typography>
                  {profile.bio && (
                    <Typography color="text.secondary" sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      mb: 2,
                      minHeight: '72px'
                    }}>
                      {profile.bio}
                    </Typography>
                  )}
                  {profile.location && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {profile.location}
                    </Typography>
                  )}
                </CardContent>
                <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                  <Button 
                    component={RouterLink} 
                    to={`/profile/${profile._id}`} 
                    variant="outlined"
                    size="small"
                  >
                    View Profile
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Home;
