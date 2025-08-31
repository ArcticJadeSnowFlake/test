import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Paper, 
  Link, 
  Divider, 
  IconButton, 
  InputAdornment,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  useTheme,
  Alert,
} from '@mui/material';
import { 
  Lock as LockIcon, 
  Person as PersonIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';
import ErrorBoundary from '../components/ErrorBoundary';

// Validation schema
const validationSchema = Yup.object({
  email: Yup.string()
    .email('Enter a valid email')
    .required('Email is required'),
  password: Yup.string()
    .required('Password is required'),
});

const LoginPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Check for redirect message from registration
  useEffect(() => {
    if (location.state?.fromRegister) {
      setError('Registration successful! Please log in to continue.');
      // Clear the state to prevent showing the message again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setError(null);
        
        // Call login function from auth context
        await login({
          email: values.email,
          password: values.password,
          remember: rememberMe,
        });
        
        // Redirect to the intended page or home
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      } catch (err) {
        console.error('Login error:', err);
        setError(err.message || 'Invalid email or password. Please try again.');
      } finally {
        setLoading(false);
      }
    },
  });

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  return (
    <ErrorBoundary>
      <AuthLayout>
        <Box sx={{ maxWidth: 500, width: '100%', mx: 'auto' }}>
          <Paper 
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography variant="h5" component="h1">
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in to continue to Profile Site
              </Typography>
            </Box>

            {error && (
              <Alert 
                severity={error.includes('successful') ? 'success' : 'error'}
                sx={{ mb: 3 }}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={formik.handleSubmit} noValidate>
              <TextField
                margin="normal"
                fullWidth
                id="email"
                name="email"
                label="Email Address"
                autoComplete="email"
                autoFocus
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <PersonIcon 
                      color="action" 
                      sx={{ mr: 1, color: theme.palette.text.secondary }} 
                    />
                  ),
                }}
              />

              <TextField
                margin="normal"
                fullWidth
                id="password"
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && Boolean(formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <LockIcon 
                      color="action" 
                      sx={{ mr: 1, color: theme.palette.text.secondary }} 
                    />
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        onMouseDown={(e) => e.preventDefault()}
                        edge="end"
                        size="large"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 1,
                mb: 2,
              }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      color="primary"
                      size="small"
                      disabled={loading}
                    />
                  }
                  label={
                    <Typography variant="body2" color="text.secondary">
                      Remember me
                    </Typography>
                  }
                />
                <Button 
                  color="primary" 
                  size="small"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  sx={{ textTransform: 'none' }}
                >
                  Forgot password?
                </Button>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                disabled={!formik.isValid || loading}
                sx={{ mt: 1, mb: 2, py: 1.5 }}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Don't have an account?{' '}
                  <Link 
                    component={RouterLink} 
                    to="/register" 
                    variant="body2"
                    state={{ from: location.state?.from }}
                  >
                    Sign up
                  </Link>
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }}>
                <Typography variant="caption" color="text.secondary">
                  OR
                </Typography>
              </Divider>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="primary"
                  disabled={loading}
                  onClick={() => {
                    // Handle Google sign in
                  }}
                  sx={{ py: 1 }}
                >
                  <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <img 
                      src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                      alt="Google" 
                      width={20} 
                      height={20} 
                    />
                    Continue with Google
                  </Box>
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  color="primary"
                  disabled={loading}
                  onClick={() => {
                    // Handle GitHub sign in
                  }}
                  sx={{ py: 1 }}
                >
                  <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width={20} 
                      height={20} 
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    Continue with GitHub
                  </Box>
                </Button>
              </Box>
            </Box>
          </Paper>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              By signing in, you agree to our{' '}
              <Link href="#" variant="body2">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="#" variant="body2">
                Privacy Policy
              </Link>
            </Typography>
          </Box>
        </Box>
      </AuthLayout>
    </ErrorBoundary>
  );
};

export default LoginPage;
