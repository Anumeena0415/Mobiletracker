/**
 * Core type definitions for the Emergency location tracking system
 */

// ============================================================================
// Location Types
// ============================================================================

/**
 * Represents a single GPS location point with timestamp
 */
export type LocationPoint = {
  latitude: number;
  longitude: number;
  timestamp: number;
};

/**
 * Extended location data with additional metrics
 */
export interface ExtendedLocationPoint extends LocationPoint {
  accuracy?: number;
  altitude?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number | null;
}

/**
 * Location update payload sent via socket
 */
export interface LocationUpdatePayload {
  location: LocationPoint;
  deviceId: string;
  sessionId: string;
}

/**
 * Location data received by Mobile B
 */
export interface ReceivedLocationData {
  location: LocationPoint;
  senderId: string;
  timestamp: number;
}

// ============================================================================
// Tracking State Types
// ============================================================================

/**
 * Tracking session status
 */
export type TrackingStatus = 'idle' | 'starting' | 'tracking' | 'stopping' | 'error';

/**
 * State for the location sender (Mobile A)
 */
export interface LocationSenderState {
  status: TrackingStatus;
  currentLocation: LocationPoint | null;
  locationHistory: LocationPoint[];
  error: string | null;
  isConnected: boolean;
  lastSentAt: number | null;
}

/**
 * State for the location receiver (Mobile B)
 */
export interface LocationReceiverState {
  status: 'idle' | 'listening' | 'receiving' | 'error';
  currentLocation: LocationPoint | null;
  previousLocation: LocationPoint | null;
  path: LocationPoint[];
  speed: number;
  distance: number;
  lastUpdatedAt: number | null;
  isConnected: boolean;
  error: string | null;
}

// ============================================================================
// Navigation Types
// ============================================================================

/**
 * Root stack parameter list
 */
export type RootStackParamList = {
  RoleSelection: undefined;
  MobileAStack: undefined;
  MobileBStack: undefined;
};

/**
 * Mobile A stack parameter list
 */
export type MobileAStackParamList = {
  AHome: undefined;
  ATracking: undefined;
};

/**
 * Mobile B stack parameter list
 */
export type MobileBStackParamList = {
  BHome: undefined;
  BMap: undefined;
};

// ============================================================================
// API Types
// ============================================================================

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Login request payload
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Login response data
 */
export interface LoginResponse {
  token: string;
  userId: string;
  deviceId: string;
}

/**
 * User session data
 */
export interface UserSession {
  userId: string;
  deviceId: string;
  token: string;
  role: 'tracker' | 'viewer';
}

// ============================================================================
// Socket Event Types
// ============================================================================

/**
 * Socket event names used throughout the app
 */
export enum SocketEvents {
  // Connection events
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  ERROR = 'error',
  
  // Location events
  LOCATION_UPDATE = 'location:update',
  LOCATION_PUSH = 'location:push',
  LOCATION_SUBSCRIBE = 'location:subscribe',
  LOCATION_UNSUBSCRIBE = 'location:unsubscribe',
  
  // Session events
  SESSION_START = 'session:start',
  SESSION_END = 'session:end',
  SESSION_JOIN = 'session:join',
  SESSION_LEAVE = 'session:leave',
}

// ============================================================================
// Component Props Types
// ============================================================================

/**
 * Custom Button component props
 */
export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: object;
}

/**
 * Card component props
 */
export interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  style?: object;
  onPress?: () => void;
  elevation?: number;
}

/**
 * Map marker props
 */
export interface MapMarkerProps {
  location: LocationPoint;
  title?: string;
  description?: string;
  isAnimated?: boolean;
  markerColor?: string;
}

// ============================================================================
// Animation Types
// ============================================================================

/**
 * Interpolation config for smooth marker animation
 */
export interface InterpolationConfig {
  startLocation: LocationPoint;
  endLocation: LocationPoint;
  duration: number;
  progress: number;
}

/**
 * Animated location for smooth transitions
 */
export interface AnimatedLocation {
  latitude: number;
  longitude: number;
  animated: boolean;
}

