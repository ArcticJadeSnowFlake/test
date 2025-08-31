import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  TextField, 
  InputAdornment, 
  Typography, 
  CircularProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Search, FilterList, Clear } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useDebounce } from '../hooks';
import ProfileCard from './ProfileCard';
import LoadingSpinner from './LoadingSpinner';

const ProfilesGrid = ({ 
  profiles = [], 
  loading = false, 
  error = null,
  onSearch,
  onFilter,
  filters = {},
  availableRoles = [],
  showFilters = true,
  ...props 
}) => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    role: '',
    ...filters,
  });

  // Handle search with debounce
  useEffect(() => {
    if (onSearch) {
      onSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm, onSearch]);

  // Update parent when local filters change
  useEffect(() => {
    if (onFilter) {
      onFilter(localFilters);
    }
  }, [localFilters, onFilter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setLocalFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setLocalFilters({
      role: '',
    });
    setSearchTerm('');
  };

  const hasActiveFilters = localFilters.role || searchTerm;

  return (
    <Box {...props}>
      {/* Search and Filter Bar */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 2, 
          mb: 3, 
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="Search profiles..."
            variant="outlined"
            size="small"
            fullWidth
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton 
                    size="small" 
                    onClick={() => setSearchTerm('')}
                    edge="end"
                  >
                    <Clear fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              flex: '1 1 300px',
              maxWidth: '500px',
            }}
          />

          {showFilters && (
            <>
              <Tooltip title={showFilterOptions ? 'Hide filters' : 'Show filters'}>
                <IconButton 
                  onClick={() => setShowFilterOptions(!showFilterOptions)}
                  color={showFilterOptions ? 'primary' : 'default'}
                  sx={{ 
                    ml: 'auto',
                    border: `1px solid ${showFilterOptions 
                      ? theme.palette.primary.main 
                      : theme.palette.action.disabled
                    }`,
                  }}
                >
                  <FilterList fontSize="small" />
                </IconButton>
              </Tooltip>

              {hasActiveFilters && (
                <Chip
                  label="Clear all"
                  onClick={clearFilters}
                  onDelete={clearFilters}
                  variant="outlined"
                  size="small"
                  sx={{ ml: 1 }}
                />
              )}
            </>
          )}
        </Box>

        {/* Filter Options */}
        {showFilterOptions && showFilters && (
          <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="role-filter-label">Role</InputLabel>
              <Select
                labelId="role-filter-label"
                id="role-filter"
                name="role"
                value={localFilters.role || ''}
                label="Role"
                onChange={handleFilterChange}
                size="small"
              >
                <MenuItem value="">
                  <em>All Roles</em>
                </MenuItem>
                {availableRoles.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}
      </Paper>

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 8 }}>
          <LoadingSpinner size={60} />
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Paper 
          elevation={0} 
          sx={{ 
            p: 3, 
            textAlign: 'center',
            backgroundColor: theme.palette.error.background,
            border: `1px solid ${theme.palette.error.light}`,
          }}
        >
          <Typography color="error">
            {error.message || 'An error occurred while loading profiles.'}
          </Typography>
        </Paper>
      )}

      {/* Empty State */}
      {!loading && !error && profiles.length === 0 && (
        <Paper 
          elevation={0} 
          sx={{ 
            p: 4, 
            textAlign: 'center',
            backgroundColor: theme.palette.background.paper,
            border: `1px dashed ${theme.palette.divider}`,
            borderRadius: 2,
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No profiles found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {searchTerm || localFilters.role 
              ? 'Try adjusting your search or filter criteria.'
              : 'There are no profiles to display at the moment.'}
          </Typography>
        </Paper>
      )}

      {/* Profiles Grid */}
      {!loading && !error && profiles.length > 0 && (
        <Grid container spacing={3}>
          {profiles.map((profile) => (
            <Grid item key={profile._id} xs={12} sm={6} md={4} lg={3}>
              <ProfileCard profile={profile} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ProfilesGrid;
