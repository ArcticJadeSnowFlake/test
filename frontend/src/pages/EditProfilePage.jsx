import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Paper, 
  Grid, 
  Divider,
  CircularProgress,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Alert,
} from '@mui/material';
import { 
  Save as SaveIcon, 
  ArrowBack as ArrowBackIcon,
  Person,
  Email,
  LocationOn,
  Language,
  Work,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBoundary from '../components/ErrorBoundary';
import AvatarUpload from '../components/AvatarUpload';
import { DEFAULT_AVATAR } from '../utils/config';

// Validation schema using Yup
const validationSchema = Yup.object({
  name: Yup.string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  email: Yup.string()
    .email('Enter a valid email')
    .required('Email is required'),
  location: Yup.string()
    .max(100, 'Location must be less than 100 characters'),
  website: Yup.string()
    .url('Enter a valid URL')
    .max(255, 'Website must be less than 255 characters'),
  bio: Yup.string()
    .max(1000, 'Bio must be less than 1000 characters'),
  role: Yup.string()
    .max(50, 'Role must be less than 50 characters'),
});

const EditProfilePage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isAvatarChanged, setIsAvatarChanged] = useState(false);

  // Available roles (could be fetched from the server)
  const availableRoles = [
    'Developer',
    'Designer',
    'Product Manager',
    'Entrepreneur',
    'Student',
    'Other'
  ];

  // Initialize form with formik
  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      location: '',
      website: '',
      bio: '',
      role: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setSaving(true);
        setError(null);

        // Prepare profile data
        const profileData = {
          ...values,
          ...(isAvatarChanged && { avatar: avatarUrl }),
        };

        // Update profile
        const updatedProfile = await profileApi.update(profileData);
        
        // Update auth context with new user data
        if (updateUser) {
          updateUser(updatedProfile);
        }

        // Show success message and redirect to profile
        // You can use a toast notification here
        navigate(`/profile/${user._id}`);
      } catch (err) {
        console.error('Error updating profile:', err);
        setError(err.message || 'Failed to update profile');
      } finally {
        setSaving(false);
      }
    },
  });

  // Load user profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await profileApi.getById(user._id);
        
        // Set form values
        formik.setValues({
          name: data.name || '',
          email: data.email || '',
          location: data.location || '',
          website: data.website || '',
          bio: data.bio || '',
          role: data.role || '',
        });
        
        // Set avatar URL if exists
        if (data.avatar) {
          setAvatarUrl(data.avatar);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchProfile();
    }
  }, [user]);

  const handleAvatarUpload = (url) => {
    setAvatarUrl(url);
    setIsAvatarChanged(true);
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

  return (
    <ErrorBoundary>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, md: 3 } }}>
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
          <IconButton 
            onClick={handleBack}
            color="primary"
            sx={{ mr: 2 }}
            disabled={saving}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Edit Profile
          </Typography>
        </Box>

        <Paper 
          elevation={0}
          component="form"
          onSubmit={formik.handleSubmit}
          sx={{
            p: { xs: 2, md: 4 },
            mb: 4,
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={4}>
            {/* Left Column - Avatar */}
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  Profile Picture
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                  <AvatarUpload
                    value={avatarUrl || DEFAULT_AVATAR}
                    onChange={handleAvatarUpload}
                    size={200}
                    buttonText="Change Photo"
                    disabled={saving}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Recommended size: 200x200px
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  JPG, PNG, GIF, or WebP. Max 5MB.
                </Typography>
              </Box>
            </Grid>

            {/* Right Column - Form Fields */}
            <Grid item xs={12} md={8}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    id="name"
                    name="name"
                    label="Full Name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name && Boolean(formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                    disabled={saving}
                    InputProps={{
                      startAdornment: (
                        <Person 
                          color="action" 
                          sx={{ mr: 1, color: theme.palette.text.secondary }} 
                        />
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    id="email"
                    name="email"
                    label="Email Address"
                    type="email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.email && Boolean(formik.errors.email)}
                    helperText={formik.touched.email && formik.errors.email}
                    disabled={saving}
                    InputProps={{
                      startAdornment: (
                        <Email 
                          color="action" 
                          sx={{ mr: 1, color: theme.palette.text.secondary }} 
                        />
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="role-label">Role</InputLabel>
                    <Select
                      labelId="role-label"
                      id="role"
                      name="role"
                      value={formik.values.role}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.role && Boolean(formik.errors.role)}
                      disabled={saving}
                      startAdornment={
                        <Work 
                          color="action" 
                          sx={{ mr: 1, color: theme.palette.text.secondary }} 
                        />
                      }
                      label="Role"
                    >
                      <MenuItem value="">
                        <em>Select a role</em>
                      </MenuItem>
                      {availableRoles.map((role) => (
                        <MenuItem key={role} value={role}>
                          {role}
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.role && formik.errors.role && (
                      <FormHelperText error>{formik.errors.role}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    id="location"
                    name="location"
                    label="Location"
                    value={formik.values.location}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.location && Boolean(formik.errors.location)}
                    helperText={formik.touched.location && formik.errors.location}
                    disabled={saving}
                    InputProps={{
                      startAdornment: (
                        <LocationOn 
                          color="action" 
                          sx={{ mr: 1, color: theme.palette.text.secondary }} 
                        />
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="website"
                    name="website"
                    label="Website"
                    value={formik.values.website}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.website && Boolean(formik.errors.website)}
                    helperText={formik.touched.website && formik.errors.website}
                    disabled={saving}
                    placeholder="https://example.com"
                    InputProps={{
                      startAdornment: (
                        <Language 
                          color="action" 
                          sx={{ mr: 1, color: theme.palette.text.secondary }} 
                        />
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="bio"
                    name="bio"
                    label="Bio"
                    multiline
                    rows={6}
                    value={formik.values.bio}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.bio && Boolean(formik.errors.bio)}
                    helperText={
                      (formik.touched.bio && formik.errors.bio) || 
                      `${formik.values.bio.length}/1000`
                    }
                    disabled={saving}
                    placeholder="Tell us about yourself..."
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={handleBack}
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={saving || !formik.isValid || !formik.dirty}
                      startIcon={
                        saving ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          <SaveIcon />
                        )
                      }
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </ErrorBoundary>
  );
};

export default EditProfilePage;
