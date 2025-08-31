import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import { 
  Box, 
  Avatar, 
  Button, 
  CircularProgress, 
  Typography, 
  IconButton, 
  Tooltip,
  Zoom,
  Fade
} from '@mui/material';
import { PhotoCamera, Close, ErrorOutline } from '@mui/icons-material';
import { uploadFile, validateFile } from '../utils/fileUpload';
import { APP_CONFIG } from '../utils/config';

/**
 * AvatarUpload Component
 * 
 * A reusable component for uploading and displaying user avatars with preview and progress tracking.
 * 
 * @param {Object} props - Component props
 * @param {string} [props.value=''] - Current avatar URL
 * @param {Function} props.onChange - Callback when avatar changes (receives new URL or empty string if removed)
 * @param {boolean} [props.disabled=false] - Whether the upload is disabled
 * @param {number} [props.size=120] - Size of the avatar in pixels
 * @param {boolean} [props.showLabel=true] - Whether to show the upload button label
 * @param {string} [props.buttonText='Upload Photo'] - Text for the upload button
 * @param {string} [props.helperText] - Additional helper text below the upload area
 * @param {Object} [props.sx] - Additional styles to apply to the root element
 * @returns {JSX.Element} The AvatarUpload component
 */
const AvatarUpload = ({
  value = '',
  onChange,
  disabled = false,
  size = 120,
  showLabel = true,
  buttonText = 'Upload Photo',
  helperText,
  ...props
}) => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  // Update preview when value changes
  useEffect(() => {
    setPreview(value || '');
    return () => {
      // Clean up object URLs to prevent memory leaks
      if (value && value.startsWith('blob:')) {
        URL.revokeObjectURL(value);
      }
    };
  }, [value]);

  // Handle file upload with progress tracking
  const handleFileUpload = useCallback(async (file) => {
    try {
      setUploadError('');
      setIsUploading(true);
      setUploadProgress(0);
      
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
      
      // Upload the file with progress tracking
      const result = await uploadFile(
        file,
        (progress) => setUploadProgress(progress)
      );
      
      // Call the onChange callback with the uploaded file URL
      if (onChange) {
        onChange(result);
      }
      
      return result;
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadError(error.message || 'Failed to upload image');
      setPreview('');
      if (onChange) {
        onChange('');
      }
      throw error;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [onChange]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate the file
    const { isValid, error } = validateFile(file);
    if (!isValid) {
      setUploadError(error);
      return;
    }
    
    try {
      await handleFileUpload(file);
    } catch (error) {
      // Error is already handled in handleFileUpload
    } finally {
      // Reset the file input to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (e) => {
    if (e) {
      e.stopPropagation();
    }
    
    // Clean up the preview URL if it's an object URL
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    
    setPreview('');
    setUploadError('');
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    if (onChange) {
      onChange('');
    }
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (disabled || isUploading) return;
    
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    
    // Validate the file
    const { isValid, error } = validateFile(file);
    if (!isValid) {
      setUploadError(error);
      return;
    }
    
    handleFileUpload(file);
  };

  const avatarSx = {
    width: size,
    height: size,
    fontSize: size * 0.4,
    bgcolor: 'grey.300',
    color: 'text.secondary',
    transition: theme.transitions.create(['opacity', 'transform'], {
      duration: theme.transitions.duration.shorter,
    }),
  };

  const overlaySx = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    color: 'common.white',
    borderRadius: '50%',
    opacity: 0,
    transition: theme.transitions.create('opacity'),
    '&:hover': {
      opacity: 1,
    },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={APP_CONFIG.ALLOWED_FILE_TYPES.join(',')}
        style={{ display: 'none' }}
        disabled={disabled || isUploading}
      />
      
      <Box
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        sx={{
          position: 'relative',
          cursor: disabled ? 'default' : 'pointer',
          '&:hover': {
            '& .MuiAvatar-root': {
              opacity: 0.8,
              transform: 'scale(1.02)',
            },
            '& .overlay': {
              opacity: 1,
            },
          },
        }}
      >
        <Fade in={!!preview} timeout={300}>
          <Box>
            <Avatar
              src={preview}
              alt="Profile"
              sx={{
                ...avatarSx,
                opacity: isUploading ? 0.7 : 1,
              }}
            >
              {!preview && <PhotoCamera fontSize="large" />}
            </Avatar>
            
            {!disabled && !isUploading && (
              <Box className="overlay" sx={overlaySx}>
                <PhotoCamera fontSize="large" />
                <Typography variant="caption" sx={{ mt: 1, textAlign: 'center' }}>
                  {buttonText}
                </Typography>
              </Box>
            )}
            
            {isUploading && (
              <Box className="overlay" sx={{ ...overlaySx, opacity: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)' }}>
                <CircularProgress
                  variant={uploadProgress === 0 ? 'indeterminate' : 'determinate'}
                  value={uploadProgress}
                  size={size * 0.5}
                  thickness={4}
                  sx={{ color: 'common.white' }}
                />
                <Typography variant="caption" sx={{ mt: 2, color: 'common.white' }}>
                  {uploadProgress > 0 ? `${uploadProgress}%` : 'Uploading...'}
                </Typography>
              </Box>
            )}
            
            {!disabled && preview && !isUploading && (
              <Tooltip title="Remove photo" TransitionComponent={Zoom} arrow>
                <IconButton
                  onClick={handleRemove}
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    backgroundColor: 'error.main',
                    color: 'common.white',
                    opacity: 0.9,
                    transition: 'opacity 0.2s',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'error.dark',
                    },
                  }}
                >
                  <Close />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Fade>
      </Box>

      {!preview && !isUploading && showLabel && (
        <Fade in={!preview && !isUploading}>
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button
              variant="outlined"
              color="primary"
              component="span"
              startIcon={<PhotoCamera />}
              onClick={handleClick}
              disabled={disabled}
              sx={{
                mb: 1,
                textTransform: 'none',
              }}
            >
              {buttonText}
            </Button>
            <Typography variant="caption" display="block" color="text.secondary">
              or drag and drop an image here
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">
              (Max. {APP_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB)
            </Typography>
          </Box>
        </Fade>
      )}
      
      {(uploadError || helperText) && (
        <Box sx={{ mt: 1, width: '100%', textAlign: 'center' }}>
          {uploadError ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ErrorOutline color="error" fontSize="small" sx={{ mr: 0.5 }} />
              <Typography variant="caption" color="error">
                {uploadError}
              </Typography>
            </Box>
          ) : (
            <Typography variant="caption" color="text.secondary">
              {helperText}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export default AvatarUpload;
