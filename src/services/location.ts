/**
 * Location Service
 * Handles all GPS-related operations using Expo Location API
 * 
 * This module provides:
 * - Permission management (foreground and background)
 * - Current location retrieval
 * - Location tracking/watching
 * - Background location updates
 * - Distance and speed calculations
 */

import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { LocationPoint, ExtendedLocationPoint } from '../types';
import {
  BACKGROUND_LOCATION_TASK,
  LOCATION_UPDATE_INTERVAL,
  LOCATION_ACCURACY_THRESHOLD,
  LOCATION_DISTANCE_FILTER,
  LOCATION_MAX_AGE,
} from '../utils/constants';
import { calculateDistance, calculateSpeed } from '../utils/helpers';

// ============================================================================
// Types
// ============================================================================

interface LocationSubscription {
  remove: () => void;
}

interface PermissionStatus {
  foreground: boolean;
  background: boolean;
}

type LocationCallback = (location: ExtendedLocationPoint) => void;
type BackgroundLocationCallback = (locations: ExtendedLocationPoint[]) => void;

// Store for background location callback
let backgroundLocationCallback: BackgroundLocationCallback | null = null;

// ============================================================================
// Permission Management
// ============================================================================

/**
 * Request foreground location permission
 * @returns Promise with permission granted status
 */
export const requestForegroundPermission = async (): Promise<boolean> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    const granted = status === 'granted';
    console.log('[Location] Foreground permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error) {
    console.error('[Location] Error requesting foreground permission:', error);
    return false;
  }
};

/**
 * Request background location permission
 * Note: Foreground permission must be granted first
 * @returns Promise with permission granted status
 */
export const requestBackgroundPermission = async (): Promise<boolean> => {
  try {
    // Check foreground permission first
    const foregroundStatus = await Location.getForegroundPermissionsAsync();
    if (foregroundStatus.status !== 'granted') {
      console.warn('[Location] Foreground permission required before background');
      return false;
    }

    const { status } = await Location.requestBackgroundPermissionsAsync();
    const granted = status === 'granted';
    console.log('[Location] Background permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error) {
    console.error('[Location] Error requesting background permission:', error);
    return false;
  }
};

/**
 * Request both foreground and background permissions
 * @returns Promise with permission status object
 */
export const requestAllPermissions = async (): Promise<PermissionStatus> => {
  const foreground = await requestForegroundPermission();
  
  // Only request background if foreground was granted
  const background = foreground ? await requestBackgroundPermission() : false;
  
  return { foreground, background };
};

/**
 * Check current permission status
 * @returns Promise with permission status object
 */
export const checkPermissions = async (): Promise<PermissionStatus> => {
  try {
    const foregroundStatus = await Location.getForegroundPermissionsAsync();
    const backgroundStatus = await Location.getBackgroundPermissionsAsync();
    
    return {
      foreground: foregroundStatus.status === 'granted',
      background: backgroundStatus.status === 'granted',
    };
  } catch (error) {
    console.error('[Location] Error checking permissions:', error);
    return { foreground: false, background: false };
  }
};

// ============================================================================
// Location Retrieval
// ============================================================================

/**
 * Get the current device location
 * Uses high accuracy settings for precise GPS coordinates
 * 
 * @returns Promise with current location point
 */
export const getCurrentLocation = async (): Promise<ExtendedLocationPoint | null> => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      maximumAge: LOCATION_MAX_AGE,
    });

    const locationPoint: ExtendedLocationPoint = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: location.timestamp,
      accuracy: location.coords.accuracy ?? undefined,
      altitude: location.coords.altitude ?? undefined,
      altitudeAccuracy: location.coords.altitudeAccuracy ?? undefined,
      heading: location.coords.heading ?? undefined,
      speed: location.coords.speed,
    };

    console.log('[Location] Current position:', {
      lat: locationPoint.latitude.toFixed(6),
      lng: locationPoint.longitude.toFixed(6),
      accuracy: locationPoint.accuracy?.toFixed(1),
    });

    return locationPoint;
  } catch (error) {
    console.error('[Location] Error getting current location:', error);
    return null;
  }
};

/**
 * Get the last known location (faster, may be less accurate)
 * @returns Promise with last known location or null
 */
export const getLastKnownLocation = async (): Promise<ExtendedLocationPoint | null> => {
  try {
    const location = await Location.getLastKnownPositionAsync({
      maxAge: LOCATION_MAX_AGE * 2,
      requiredAccuracy: LOCATION_ACCURACY_THRESHOLD * 2,
    });

    if (!location) return null;

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: location.timestamp,
      accuracy: location.coords.accuracy ?? undefined,
      altitude: location.coords.altitude ?? undefined,
      speed: location.coords.speed,
    };
  } catch (error) {
    console.error('[Location] Error getting last known location:', error);
    return null;
  }
};

// ============================================================================
// Location Watching (Foreground)
// ============================================================================

/**
 * Start watching location updates
 * Used for foreground tracking on Mobile A
 * 
 * @param callback - Function to call with each location update
 * @returns Promise with location subscription (call .remove() to stop)
 */
export const startLocationWatch = async (
  callback: LocationCallback
): Promise<LocationSubscription | null> => {
  try {
    // Verify permission
    const { foreground } = await checkPermissions();
    if (!foreground) {
      console.error('[Location] Foreground permission not granted');
      return null;
    }

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: LOCATION_UPDATE_INTERVAL,
        distanceInterval: LOCATION_DISTANCE_FILTER,
      },
      (location) => {
        const locationPoint: ExtendedLocationPoint = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
          accuracy: location.coords.accuracy ?? undefined,
          altitude: location.coords.altitude ?? undefined,
          altitudeAccuracy: location.coords.altitudeAccuracy ?? undefined,
          heading: location.coords.heading ?? undefined,
          speed: location.coords.speed,
        };

        callback(locationPoint);
      }
    );

    console.log('[Location] Watch started');
    return subscription;
  } catch (error) {
    console.error('[Location] Error starting location watch:', error);
    return null;
  }
};

/**
 * Stop watching location updates
 * @param subscription - Location subscription to stop
 */
export const stopLocationWatch = (subscription: LocationSubscription | null): void => {
  if (subscription) {
    subscription.remove();
    console.log('[Location] Watch stopped');
  }
};

// ============================================================================
// Background Location Tracking
// ============================================================================

/**
 * Define the background location task
 * This must be called at app startup to register the task
 */
export const defineBackgroundLocationTask = (): void => {
  TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
    if (error) {
      console.error('[Location] Background task error:', error);
      return;
    }

    if (data) {
      const { locations } = data as { locations: Location.LocationObject[] };
      
      const locationPoints: ExtendedLocationPoint[] = locations.map((loc) => ({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        timestamp: loc.timestamp,
        accuracy: loc.coords.accuracy ?? undefined,
        altitude: loc.coords.altitude ?? undefined,
        speed: loc.coords.speed,
      }));

      console.log('[Location] Background update:', locationPoints.length, 'points');
      
      // Call the registered callback if available
      if (backgroundLocationCallback) {
        backgroundLocationCallback(locationPoints);
      }
    }
  });
};

/**
 * Start background location tracking
 * Requires background permission
 * 
 * @param callback - Function to call with background location updates
 * @returns Promise indicating success
 */
export const startBackgroundLocationTracking = async (
  callback: BackgroundLocationCallback
): Promise<boolean> => {
  try {
    // Verify permissions
    const { background } = await checkPermissions();
    if (!background) {
      console.error('[Location] Background permission not granted');
      return false;
    }

    // Store the callback for the background task
    backgroundLocationCallback = callback;

    // Check if task is already running
    const isRunning = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    if (isRunning) {
      console.log('[Location] Background tracking already running');
      return true;
    }

    // Start background location updates
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: LOCATION_UPDATE_INTERVAL,
      distanceInterval: LOCATION_DISTANCE_FILTER,
      foregroundService: {
        notificationTitle: 'Emergency Tracker',
        notificationBody: 'Tracking your location in the background',
        notificationColor: '#00D9FF',
      },
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
    });

    console.log('[Location] Background tracking started');
    return true;
  } catch (error) {
    console.error('[Location] Error starting background tracking:', error);
    return false;
  }
};

/**
 * Stop background location tracking
 * @returns Promise indicating success
 */
export const stopBackgroundLocationTracking = async (): Promise<boolean> => {
  try {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    
    if (isRunning) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      console.log('[Location] Background tracking stopped');
    }

    backgroundLocationCallback = null;
    return true;
  } catch (error) {
    console.error('[Location] Error stopping background tracking:', error);
    return false;
  }
};

/**
 * Check if background tracking is currently active
 * @returns Promise with boolean status
 */
export const isBackgroundTrackingActive = async (): Promise<boolean> => {
  try {
    return await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  } catch (error) {
    return false;
  }
};

// ============================================================================
// Location Utilities
// ============================================================================

/**
 * Calculate distance between two location points
 * Wrapper around helper function for service-level access
 * 
 * @param point1 - First location point
 * @param point2 - Second location point
 * @returns Distance in meters
 */
export const getDistance = (point1: LocationPoint, point2: LocationPoint): number => {
  return calculateDistance(point1, point2);
};

/**
 * Calculate speed between two location points
 * 
 * @param point1 - First location point (older)
 * @param point2 - Second location point (newer)
 * @returns Speed in meters per second
 */
export const getSpeed = (point1: LocationPoint, point2: LocationPoint): number => {
  return calculateSpeed(point1, point2);
};

/**
 * Check if GPS is enabled on the device
 * @returns Promise with enabled status
 */
export const isGpsEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await Location.hasServicesEnabledAsync();
    return enabled;
  } catch (error) {
    console.error('[Location] Error checking GPS status:', error);
    return false;
  }
};

/**
 * Calculate the total distance of a path
 * 
 * @param path - Array of location points
 * @returns Total distance in meters
 */
export const calculatePathDistance = (path: LocationPoint[]): number => {
  if (path.length < 2) return 0;
  
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += calculateDistance(path[i - 1], path[i]);
  }
  return total;
};

/**
 * Calculate average speed over a path
 * 
 * @param path - Array of location points with timestamps
 * @returns Average speed in meters per second
 */
export const calculateAverageSpeed = (path: LocationPoint[]): number => {
  if (path.length < 2) return 0;
  
  const totalDistance = calculatePathDistance(path);
  const timeDiff = Math.abs(path[path.length - 1].timestamp - path[0].timestamp) / 1000;
  
  if (timeDiff === 0) return 0;
  return totalDistance / timeDiff;
};

// ============================================================================
// Export Default Service Object
// ============================================================================

export default {
  // Permissions
  requestForegroundPermission,
  requestBackgroundPermission,
  requestAllPermissions,
  checkPermissions,
  
  // Location retrieval
  getCurrentLocation,
  getLastKnownLocation,
  
  // Foreground tracking
  startLocationWatch,
  stopLocationWatch,
  
  // Background tracking
  defineBackgroundLocationTask,
  startBackgroundLocationTracking,
  stopBackgroundLocationTracking,
  isBackgroundTrackingActive,
  
  // Utilities
  getDistance,
  getSpeed,
  isGpsEnabled,
  calculatePathDistance,
  calculateAverageSpeed,
};

