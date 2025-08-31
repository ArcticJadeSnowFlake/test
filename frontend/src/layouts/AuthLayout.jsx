import React from 'react';
import { Box, Container, Typography, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';

const AuthContainer = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(3, 2),
  backgroundColor: theme.palette.background.default,
  backgroundImage: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
}));

const ContentWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: 500,
  margin: '0 auto',
  position: 'relative',
  zIndex: 1,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: theme.shape.borderRadius * 2,
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[10],
    zIndex: -1,
  },
}));

const Header = styled(Box)(({ theme }) => ({
  textAlign: 'center',
  marginBottom: theme.spacing(4),
  padding: theme.spacing(0, 3, 3, 3),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const Logo = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(2),
  '& img': {
    height: 48,
    width: 'auto',
  },
}));

const AuthLayout = ({ children, title, subtitle }) => {
  const theme = useTheme();

  return (
    <AuthContainer>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <ContentWrapper>
          <Header>
            <Logo>
              <img 
                src="/logo.svg" 
                alt="Logo" 
                onError={(e) => {
                  // Fallback to a simple text logo if image fails to load
                  e.target.style.display = 'none';
                  const textLogo = document.createElement('div');
                  textLogo.textContent = 'ProfileSite';
                  textLogo.style.fontSize = '24px';
                  textLogo.style.fontWeight = 'bold';
                  textLogo.style.color = theme.palette.primary.main;
                  e.target.parentNode.appendChild(textLogo);
                }}
              />
            </Logo>
            <Typography 
              component="h1" 
              variant="h4" 
              gutterBottom
              sx={{
                fontWeight: 700,
                color: theme.palette.text.primary,
                marginBottom: 1,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{
                  maxWidth: 400,
                  margin: '0 auto',
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Header>
          
          <Box sx={{ p: { xs: 3, md: 4 } }}>
            {children}
          </Box>
        </ContentWrapper>
      </motion.div>
      
      {/* Decorative elements */}
      <Box 
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          zIndex: 0,
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${theme.palette.primary.light} 0%, transparent 70%)`,
            opacity: 0.2,
          },
          '&::before': {
            width: 600,
            height: 600,
            top: -200,
            right: -200,
          },
          '&::after': {
            width: 400,
            height: 400,
            bottom: -100,
            left: -100,
          },
        }}
      />
    </AuthContainer>
  );
};

export default AuthLayout;
