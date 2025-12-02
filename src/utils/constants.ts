/**
 * Application-wide constants and configuration values
 */

import {
  scaleWidth,
  scaleFontSize,
  scale,
  getResponsiveSpacing,
  getResponsiveFontSizes,
  getResponsiveBorderRadius,
} from './responsive';

// ============================================================================
// API Configuration
// ============================================================================

/**
 * Base URL for the backend API
 * Replace with your actual backend URL in production
 */
export const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Socket.IO server URL
 * Replace with your actual socket server URL in production
 */
export const SOCKET_URL = 'http://localhost:3000';

/**
 * API request timeout in milliseconds
 */
export const API_TIMEOUT = 30000;

// ============================================================================
// Location Tracking Configuration
// ============================================================================

/**
 * GPS update interval in milliseconds (1-2 seconds as per requirements)
 */
export const LOCATION_UPDATE_INTERVAL = 1500;

/**
 * Minimum accuracy required for GPS readings (in meters)
 */
export const LOCATION_ACCURACY_THRESHOLD = 20;

/**
 * Distance filter for location updates (in meters)
 * Minimum distance change required to trigger an update
 */
export const LOCATION_DISTANCE_FILTER = 5;

/**
 * Maximum age of cached location before requesting fresh data (ms)
 */
export const LOCATION_MAX_AGE = 5000;

/**
 * Background location task name
 */
export const BACKGROUND_LOCATION_TASK = 'background-location-task';

// ============================================================================
// Map Configuration
// ============================================================================

/**
 * Default map region (centered on a neutral location)
 */
export const DEFAULT_MAP_REGION = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

/**
 * Default zoom level for the map
 */
export const DEFAULT_ZOOM_LEVEL = 15;

/**
 * Map animation duration in milliseconds
 */
export const MAP_ANIMATION_DURATION = 500;

/**
 * Marker animation duration for smooth movement
 */
export const MARKER_ANIMATION_DURATION = 1000;

// ============================================================================
// UI Constants
// ============================================================================

/**
 * Theme colors for the application
 */
export const COLORS = {
  // Primary palette - Deep Ocean Blue theme
  primary: '#0A1929',
  primaryLight: '#1A365D',
  primaryDark: '#050D19',
  
  // Accent colors - Electric Cyan
  accent: '#00D9FF',
  accentLight: '#5CEFFF',
  accentDark: '#00A8CC',
  
  // Secondary - Coral Orange
  secondary: '#FF6B6B',
  secondaryLight: '#FF9999',
  secondaryDark: '#E64545',
  
  // Success - Emerald Green
  success: '#10B981',
  successLight: '#34D399',
  successDark: '#059669',
  
  // Warning - Amber
  warning: '#F59E0B',
  warningLight: '#FBBF24',
  warningDark: '#D97706',
  
  // Error - Rose Red
  error: '#EF4444',
  errorLight: '#F87171',
  errorDark: '#DC2626',
  
  // Neutral palette
  white: '#FFFFFF',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  
  // Text colors
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',
  textOnPrimary: '#FFFFFF',
  
  // Map specific
  mapMarkerA: '#FF6B6B',
  mapMarkerB: '#00D9FF',
  mapPolyline: '#00D9FF',
  mapPolylineStroke: '#0A1929',
  
  // Status colors
  online: '#10B981',
  offline: '#94A3B8',
  tracking: '#00D9FF',
  stopped: '#EF4444',
};

/**
 * Base font sizes (static values for reference)
 * Use RESPONSIVE_FONT_SIZES for dynamic scaling
 */
export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
};

/**
 * Responsive font sizes that scale with screen size
 */
export const RESPONSIVE_FONT_SIZES = getResponsiveFontSizes();

/**
 * Base spacing values (based on 4px grid)
 * Use RESPONSIVE_SPACING for dynamic scaling
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

/**
 * Responsive spacing that scales with screen size
 */
export const RESPONSIVE_SPACING = getResponsiveSpacing();

/**
 * Base border radius values
 * Use RESPONSIVE_BORDER_RADIUS for dynamic scaling
 */
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

/**
 * Responsive border radius that scales with screen size
 */
export const RESPONSIVE_BORDER_RADIUS = getResponsiveBorderRadius();

/**
 * Responsive scaling helper functions re-exported for convenience
 */
export { scaleWidth, scaleFontSize, scale } from './responsive';

/**
 * Shadow presets
 */
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

// ============================================================================
// Animation Constants
// ============================================================================

/**
 * Default animation durations
 */
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
  verySlow: 1000,
};

/**
 * Interpolation steps for smooth marker animation
 */
export const INTERPOLATION_STEPS = 60;

// ============================================================================
// Error Messages
// ============================================================================

export const ERROR_MESSAGES = {
  LOCATION_PERMISSION_DENIED: 'Location permission was denied. Please enable location access in settings.',
  LOCATION_UNAVAILABLE: 'Unable to get current location. Please check your GPS settings.',
  SOCKET_CONNECTION_FAILED: 'Failed to connect to the server. Please check your internet connection.',
  API_REQUEST_FAILED: 'Request failed. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

// ============================================================================
// App Info
// ============================================================================

export const APP_INFO = {
  name: 'Emergency',
  version: '1.0.0',
  description: 'Real-time location tracking and sharing system',
  mobileA: {
    name: 'Tracker',
    description: 'Track and share your location in real-time',
  },
  mobileB: {
    name: 'Viewer',
    description: 'View and monitor shared locations on a map',
  },
};

