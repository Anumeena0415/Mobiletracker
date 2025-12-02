/**
 * useLocationSender Hook
 * 
 * Custom hook for Mobile A (Tracker App) to:
 * - Start/stop GPS tracking
 * - Send location updates via socket
 * - Manage tracking state and history
 * 
 * This hook handles foreground and background location tracking,
 * socket connectivity, and cleanup on unmount.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  LocationPoint,
  ExtendedLocationPoint,
  LocationSenderState,
  TrackingStatus,
  LocationUpdatePayload,
} from '../types';
import {
  requestAllPermissions,
  checkPermissions,
  getCurrentLocation,
  startLocationWatch,
  stopLocationWatch,
  startBackgroundLocationTracking,
  stopBackgroundLocationTracking,
} from '../services/location';
import {
  connectSocket,
  disconnectSocket,
  emitLocationUpdate,
  emitSessionStart,
  emitSessionEnd,
  isSocketConnected,
} from '../services/socket';
import { generateDeviceId, generateSessionId } from '../utils/helpers';
import { LOCATION_UPDATE_INTERVAL } from '../utils/constants';

// ============================================================================
// Hook Return Type
// ============================================================================

interface UseLocationSenderReturn {
  // State
  status: TrackingStatus;
  currentLocation: LocationPoint | null;
  locationHistory: LocationPoint[];
  error: string | null;
  isConnected: boolean;
  
  // Actions
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
  requestPermissions: () => Promise<boolean>;
  
  // Metadata
  deviceId: string;
  sessionId: string | null;
  lastSentAt: number | null;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export const useLocationSender = (): UseLocationSenderReturn => {
  // ============================================================================
  // State Management
  // ============================================================================
  
  const [state, setState] = useState<LocationSenderState>({
    status: 'idle',
    currentLocation: null,
    locationHistory: [],
    error: null,
    isConnected: false,
    lastSentAt: null,
  });

  // Refs for persistent values
  const deviceIdRef = useRef<string>(generateDeviceId());
  const sessionIdRef = useRef<string | null>(null);
  const locationSubscriptionRef = useRef<{ remove: () => void } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // ============================================================================
  // Utility Functions
  // ============================================================================

  /**
   * Update specific state properties
   */
  const updateState = useCallback((updates: Partial<LocationSenderState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  /**
   * Convert ExtendedLocationPoint to LocationPoint
   */
  const toLocationPoint = (extended: ExtendedLocationPoint): LocationPoint => ({
    latitude: extended.latitude,
    longitude: extended.longitude,
    timestamp: extended.timestamp,
  });

  // ============================================================================
  // Permission Handling
  // ============================================================================

  /**
   * Request location permissions (foreground and background)
   * @returns Boolean indicating if permissions were granted
   */
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      const permissions = await requestAllPermissions();
      
      if (!permissions.foreground) {
        updateState({
          error: 'Location permission denied. Please enable location access.',
          status: 'error',
        });
        return false;
      }
      
      // Background permission is optional but recommended
      if (!permissions.background) {
        console.warn('[useLocationSender] Background permission not granted');
      }
      
      return permissions.foreground;
    } catch (error) {
      updateState({
        error: 'Failed to request permissions',
        status: 'error',
      });
      return false;
    }
  }, [updateState]);

  // ============================================================================
  // Location Handling
  // ============================================================================

  /**
   * Handle incoming location updates
   * Called both from foreground watch and interval polling
   */
  const handleLocationUpdate = useCallback(
    (location: ExtendedLocationPoint) => {
      const locationPoint = toLocationPoint(location);
      
      // Update state with new location
      setState((prev) => ({
        ...prev,
        currentLocation: locationPoint,
        locationHistory: [...prev.locationHistory.slice(-99), locationPoint], // Keep last 100 points
      }));

      // Send to server via socket if connected
      if (isSocketConnected()) {
        const payload: LocationUpdatePayload = {
          location: locationPoint,
          deviceId: deviceIdRef.current,
          sessionId: sessionIdRef.current || 'unknown',
        };
        
        emitLocationUpdate(payload);
        updateState({ lastSentAt: Date.now() });
      }
    },
    [updateState]
  );

  /**
   * Poll current location (backup for watch failures)
   */
  const pollLocation = useCallback(async () => {
    const location = await getCurrentLocation();
    if (location) {
      handleLocationUpdate(location);
    }
  }, [handleLocationUpdate]);

  // ============================================================================
  // Tracking Control
  // ============================================================================

  /**
   * Start location tracking
   * - Connects to socket
   * - Starts foreground location watch
   * - Optionally starts background tracking
   */
  const startTracking = useCallback(async () => {
    try {
      updateState({ status: 'starting', error: null });

      // Check permissions
      const permissions = await checkPermissions();
      if (!permissions.foreground) {
        const granted = await requestPermissions();
        if (!granted) return;
      }

      // Connect to socket
      try {
        await connectSocket();
        updateState({ isConnected: true });
      } catch (socketError) {
        console.warn('[useLocationSender] Socket connection failed, continuing without socket');
        updateState({ isConnected: false });
      }

      // Generate new session ID
      sessionIdRef.current = generateSessionId();
      
      // Emit session start
      if (isSocketConnected()) {
        emitSessionStart(deviceIdRef.current, sessionIdRef.current);
      }

      // Get initial location
      const initialLocation = await getCurrentLocation();
      if (initialLocation) {
        handleLocationUpdate(initialLocation);
      }

      // Start foreground location watch
      const subscription = await startLocationWatch(handleLocationUpdate);
      locationSubscriptionRef.current = subscription;

      // Start backup polling interval (every 2 seconds)
      intervalRef.current = setInterval(pollLocation, LOCATION_UPDATE_INTERVAL);

      // Try to start background tracking
      if (permissions.background) {
        await startBackgroundLocationTracking((locations) => {
          // Handle background updates
          locations.forEach(handleLocationUpdate);
        });
      }

      updateState({ status: 'tracking' });
      console.log('[useLocationSender] Tracking started');
    } catch (error) {
      console.error('[useLocationSender] Failed to start tracking:', error);
      updateState({
        status: 'error',
        error: 'Failed to start tracking. Please try again.',
      });
    }
  }, [handleLocationUpdate, pollLocation, requestPermissions, updateState]);

  /**
   * Stop location tracking
   * - Stops foreground watch
   * - Stops background tracking
   * - Disconnects from socket
   * - Clears state
   */
  const stopTracking = useCallback(async () => {
    try {
      updateState({ status: 'stopping' });

      // Clear polling interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Stop foreground watch
      stopLocationWatch(locationSubscriptionRef.current);
      locationSubscriptionRef.current = null;

      // Stop background tracking
      await stopBackgroundLocationTracking();

      // Emit session end
      if (isSocketConnected() && sessionIdRef.current) {
        emitSessionEnd(sessionIdRef.current);
      }

      sessionIdRef.current = null;

      updateState({
        status: 'idle',
        isConnected: false,
        lastSentAt: null,
      });

      console.log('[useLocationSender] Tracking stopped');
    } catch (error) {
      console.error('[useLocationSender] Error stopping tracking:', error);
      updateState({
        status: 'error',
        error: 'Failed to stop tracking properly.',
      });
    }
  }, [updateState]);

  // ============================================================================
  // App State Handling
  // ============================================================================

  useEffect(() => {
    /**
     * Handle app state changes (foreground/background)
     */
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log('[useLocationSender] App state:', appStateRef.current, '->', nextAppState);
      
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App came to foreground
        // Re-poll location immediately
        if (state.status === 'tracking') {
          pollLocation();
        }
      }
      
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
  }, [state.status, pollLocation]);

  // ============================================================================
  // Cleanup on Unmount
  // ============================================================================

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      stopLocationWatch(locationSubscriptionRef.current);
      stopBackgroundLocationTracking();
      
      if (sessionIdRef.current) {
        emitSessionEnd(sessionIdRef.current);
      }
      
      // Don't disconnect socket on unmount - might be used elsewhere
    };
  }, []);

  // ============================================================================
  // Return Hook Values
  // ============================================================================

  return {
    // State
    status: state.status,
    currentLocation: state.currentLocation,
    locationHistory: state.locationHistory,
    error: state.error,
    isConnected: state.isConnected,
    
    // Actions
    startTracking,
    stopTracking,
    requestPermissions,
    
    // Metadata
    deviceId: deviceIdRef.current,
    sessionId: sessionIdRef.current,
    lastSentAt: state.lastSentAt,
  };
};

export default useLocationSender;

