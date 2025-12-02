/**
 * Utility helper functions for the Emergency app
 */

import { LocationPoint, InterpolationConfig } from '../types';
import { INTERPOLATION_STEPS } from './constants';

// ============================================================================
// Distance & Speed Calculations
// ============================================================================

/**
 * Calculate the distance between two GPS coordinates using the Haversine formula
 * @param point1 - First location point
 * @param point2 - Second location point
 * @returns Distance in meters
 */
export function calculateDistance(point1: LocationPoint, point2: LocationPoint): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = toRadians(point1.latitude);
  const φ2 = toRadians(point2.latitude);
  const Δφ = toRadians(point2.latitude - point1.latitude);
  const Δλ = toRadians(point2.longitude - point1.longitude);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Calculate total distance of a path
 * @param path - Array of location points
 * @returns Total distance in meters
 */
export function calculateTotalDistance(path: LocationPoint[]): number {
  if (path.length < 2) return 0;

  let totalDistance = 0;
  for (let i = 1; i < path.length; i++) {
    totalDistance += calculateDistance(path[i - 1], path[i]);
  }
  return totalDistance;
}

/**
 * Calculate speed between two points
 * @param point1 - First location point (with timestamp)
 * @param point2 - Second location point (with timestamp)
 * @returns Speed in meters per second
 */
export function calculateSpeed(point1: LocationPoint, point2: LocationPoint): number {
  const distance = calculateDistance(point1, point2);
  const timeDiff = Math.abs(point2.timestamp - point1.timestamp) / 1000; // Convert to seconds

  if (timeDiff === 0) return 0;
  return distance / timeDiff;
}

/**
 * Convert speed from m/s to km/h
 * @param speedMps - Speed in meters per second
 * @returns Speed in kilometers per hour
 */
export function metersPerSecondToKmh(speedMps: number): number {
  return speedMps * 3.6;
}

/**
 * Convert degrees to radians
 * @param degrees - Angle in degrees
 * @returns Angle in radians
 */
export function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Convert radians to degrees
 * @param radians - Angle in radians
 * @returns Angle in degrees
 */
export function toDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

// ============================================================================
// Location Interpolation (for smooth marker animation)
// ============================================================================

/**
 * Interpolate between two location points for smooth animation
 * Uses linear interpolation (lerp) for coordinates
 * 
 * @param config - Interpolation configuration
 * @returns Interpolated location point
 */
export function interpolateLocation(config: InterpolationConfig): LocationPoint {
  const { startLocation, endLocation, progress } = config;

  // Clamp progress between 0 and 1
  const clampedProgress = Math.max(0, Math.min(1, progress));

  const latitude =
    startLocation.latitude + (endLocation.latitude - startLocation.latitude) * clampedProgress;
  const longitude =
    startLocation.longitude + (endLocation.longitude - startLocation.longitude) * clampedProgress;

  // Interpolate timestamp as well
  const timestamp = Math.round(
    startLocation.timestamp + (endLocation.timestamp - startLocation.timestamp) * clampedProgress
  );

  return { latitude, longitude, timestamp };
}

/**
 * Generate an array of interpolated points between two locations
 * Useful for creating smooth animation paths
 * 
 * @param startLocation - Starting location
 * @param endLocation - Ending location
 * @param steps - Number of interpolation steps
 * @returns Array of interpolated location points
 */
export function generateInterpolationPath(
  startLocation: LocationPoint,
  endLocation: LocationPoint,
  steps: number = INTERPOLATION_STEPS
): LocationPoint[] {
  const path: LocationPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const progress = i / steps;
    path.push(
      interpolateLocation({
        startLocation,
        endLocation,
        progress,
        duration: 0,
      })
    );
  }

  return path;
}

/**
 * Ease-out cubic function for smoother deceleration
 * @param t - Progress value (0 to 1)
 * @returns Eased value
 */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Ease-in-out cubic function for smooth start and end
 * @param t - Progress value (0 to 1)
 * @returns Eased value
 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================================================
// Formatting Helpers
// ============================================================================

/**
 * Format distance for display
 * @param meters - Distance in meters
 * @returns Formatted distance string (e.g., "1.5 km" or "500 m")
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

/**
 * Format speed for display
 * @param speedMps - Speed in meters per second
 * @returns Formatted speed string in km/h
 */
export function formatSpeed(speedMps: number): string {
  const kmh = metersPerSecondToKmh(speedMps);
  return `${kmh.toFixed(1)} km/h`;
}

/**
 * Format coordinates for display
 * @param location - Location point
 * @returns Formatted coordinates string
 */
export function formatCoordinates(location: LocationPoint): string {
  return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
}

/**
 * Format timestamp for display
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Format date and time for display
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date time string
 */
export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Format duration in milliseconds to human readable string
 * @param ms - Duration in milliseconds
 * @returns Formatted duration string
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

// ============================================================================
// Validation Helpers
// ============================================================================

/**
 * Check if a location point is valid
 * @param location - Location point to validate
 * @returns Boolean indicating validity
 */
export function isValidLocation(location: LocationPoint | null | undefined): location is LocationPoint {
  if (!location) return false;
  
  return (
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number' &&
    typeof location.timestamp === 'number' &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180 &&
    !isNaN(location.latitude) &&
    !isNaN(location.longitude)
  );
}

/**
 * Check if coordinates are within a reasonable range of each other
 * Useful for filtering outliers
 * @param location1 - First location
 * @param location2 - Second location
 * @param maxDistanceMeters - Maximum allowed distance
 * @returns Boolean indicating if locations are within range
 */
export function areLocationsInRange(
  location1: LocationPoint,
  location2: LocationPoint,
  maxDistanceMeters: number = 1000
): boolean {
  const distance = calculateDistance(location1, location2);
  return distance <= maxDistanceMeters;
}

// ============================================================================
// ID Generation
// ============================================================================

/**
 * Generate a unique device ID
 * @returns Unique device ID string
 */
export function generateDeviceId(): string {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique session ID
 * @returns Unique session ID string
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================================================
// Map Region Helpers
// ============================================================================

/**
 * Calculate map region to fit a path of points
 * @param points - Array of location points
 * @param padding - Padding factor (default 1.2 for 20% padding)
 * @returns Map region object
 */
export function calculateMapRegion(
  points: LocationPoint[],
  padding: number = 1.2
): {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
} {
  if (points.length === 0) {
    return {
      latitude: 0,
      longitude: 0,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }

  if (points.length === 1) {
    return {
      latitude: points[0].latitude,
      longitude: points[0].longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }

  let minLat = points[0].latitude;
  let maxLat = points[0].latitude;
  let minLng = points[0].longitude;
  let maxLng = points[0].longitude;

  points.forEach((point) => {
    minLat = Math.min(minLat, point.latitude);
    maxLat = Math.max(maxLat, point.latitude);
    minLng = Math.min(minLng, point.longitude);
    maxLng = Math.max(maxLng, point.longitude);
  });

  const latDelta = (maxLat - minLat) * padding || 0.01;
  const lngDelta = (maxLng - minLng) * padding || 0.01;

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: latDelta,
    longitudeDelta: lngDelta,
  };
}

/**
 * Calculate bearing between two points
 * @param from - Starting point
 * @param to - Ending point
 * @returns Bearing in degrees (0-360)
 */
export function calculateBearing(from: LocationPoint, to: LocationPoint): number {
  const φ1 = toRadians(from.latitude);
  const φ2 = toRadians(to.latitude);
  const Δλ = toRadians(to.longitude - from.longitude);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);

  return (toDegrees(θ) + 360) % 360;
}

