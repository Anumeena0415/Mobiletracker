/**
 * useLocationReceiver Hook
 * 
 * Custom hook for Mobile B (Viewer App) to:
 * - Listen for location updates via socket
 * - Track location history (path)
 * - Calculate speed and distance
 * - Provide smooth animation interpolation
 * 
 * This hook manages the real-time reception of location data
 * from Mobile A and maintains derived metrics.
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  LocationPoint,
  LocationReceiverState,
  ReceivedLocationData,
} from '../types';
import {
  connectSocket,
  disconnectSocket,
  subscribeToLocationUpdates,
  isSocketConnected,
  onConnect,
  onDisconnect,
} from '../services/socket';
import {
  calculateDistance,
  calculateSpeed,
  interpolateLocation,
  easeOutCubic,
  calculateTotalDistance,
} from '../utils/helpers';
import { MARKER_ANIMATION_DURATION, INTERPOLATION_STEPS } from '../utils/constants';

// ============================================================================
// Hook Return Type
// ============================================================================

interface UseLocationReceiverReturn {
  // State
  currentLocation: LocationPoint | null;
  previousLocation: LocationPoint | null;
  animatedLocation: LocationPoint | null;
  path: LocationPoint[];
  speed: number;
  distance: number;
  lastUpdatedAt: number | null;
  isConnected: boolean;
  isReceiving: boolean;
  error: string | null;
  
  // Actions
  startListening: (trackerId?: string) => Promise<void>;
  stopListening: () => void;
  clearPath: () => void;
  
  // Derived data
  formattedSpeed: string;
  formattedDistance: string;
  averageSpeed: number;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export const useLocationReceiver = (): UseLocationReceiverReturn => {
  // ============================================================================
  // State Management
  // ============================================================================
  
  const [state, setState] = useState<LocationReceiverState>({
    status: 'idle',
    currentLocation: null,
    previousLocation: null,
    path: [],
    speed: 0,
    distance: 0,
    lastUpdatedAt: null,
    isConnected: false,
    error: null,
  });

  // Animated location for smooth marker transitions
  const [animatedLocation, setAnimatedLocation] = useState<LocationPoint | null>(null);

  // Refs
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const animationStartTimeRef = useRef<number>(0);
  const trackerIdRef = useRef<string | null>(null);

  // ============================================================================
  // Utility Functions
  // ============================================================================

  /**
   * Update specific state properties
   */
  const updateState = useCallback((updates: Partial<LocationReceiverState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  // ============================================================================
  // Animation Logic
  // ============================================================================

  /**
   * Animate marker from previous to current location
   * Uses requestAnimationFrame for smooth 60fps animation
   */
  const animateMarker = useCallback(
    (from: LocationPoint, to: LocationPoint) => {
      // Cancel any existing animation
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      animationStartTimeRef.current = Date.now();

      const animate = () => {
        const elapsed = Date.now() - animationStartTimeRef.current;
        const progress = Math.min(elapsed / MARKER_ANIMATION_DURATION, 1);
        
        // Apply easing for smooth deceleration
        const easedProgress = easeOutCubic(progress);

        // Calculate interpolated position
        const interpolated = interpolateLocation({
          startLocation: from,
          endLocation: to,
          progress: easedProgress,
          duration: MARKER_ANIMATION_DURATION,
        });

        setAnimatedLocation(interpolated);

        // Continue animation if not complete
        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animate);
        } else {
          // Animation complete - set final position
          setAnimatedLocation(to);
          animationFrameRef.current = null;
        }
      };

      // Start animation
      animationFrameRef.current = requestAnimationFrame(animate);
    },
    []
  );

  // ============================================================================
  // Location Update Handling
  // ============================================================================

  /**
   * Handle incoming location updates from socket
   */
  const handleLocationUpdate = useCallback(
    (data: ReceivedLocationData) => {
      const newLocation = data.location;
      
      setState((prev) => {
        // Calculate speed if we have a previous location
        let newSpeed = prev.speed;
        if (prev.currentLocation) {
          newSpeed = calculateSpeed(prev.currentLocation, newLocation);
        }

        // Calculate new total distance
        let newDistance = prev.distance;
        if (prev.currentLocation) {
          const segmentDistance = calculateDistance(prev.currentLocation, newLocation);
          newDistance = prev.distance + segmentDistance;
        }

        // Update path (keep last 500 points)
        const newPath = [...prev.path, newLocation].slice(-500);

        // Start marker animation
        if (prev.currentLocation) {
          animateMarker(prev.currentLocation, newLocation);
        } else {
          // First location - no animation needed
          setAnimatedLocation(newLocation);
        }

        return {
          ...prev,
          status: 'receiving',
          previousLocation: prev.currentLocation,
          currentLocation: newLocation,
          path: newPath,
          speed: newSpeed,
          distance: newDistance,
          lastUpdatedAt: data.timestamp,
        };
      });

      console.log('[useLocationReceiver] Location received:', {
        lat: newLocation.latitude.toFixed(6),
        lng: newLocation.longitude.toFixed(6),
      });
    },
    [animateMarker]
  );

  // ============================================================================
  // Connection Management
  // ============================================================================

  /**
   * Start listening for location updates
   * @param trackerId - Optional ID of specific tracker to follow
   */
  const startListening = useCallback(
    async (trackerId?: string) => {
      try {
        updateState({ status: 'listening', error: null });

        // Connect to socket
        await connectSocket();
        updateState({ isConnected: true });

        // Store tracker ID
        trackerIdRef.current = trackerId || 'all';

        // Subscribe to location updates
        unsubscribeRef.current = subscribeToLocationUpdates(
          trackerId || '',
          handleLocationUpdate
        );

        console.log('[useLocationReceiver] Started listening for:', trackerIdRef.current);
      } catch (error) {
        console.error('[useLocationReceiver] Failed to start listening:', error);
        updateState({
          status: 'error',
          error: 'Failed to connect. Please check your internet connection.',
          isConnected: false,
        });
      }
    },
    [handleLocationUpdate, updateState]
  );

  /**
   * Stop listening for location updates
   */
  const stopListening = useCallback(() => {
    // Unsubscribe from socket events
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    // Cancel any running animation
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    trackerIdRef.current = null;

    updateState({
      status: 'idle',
      // Keep location data for reference
    });

    console.log('[useLocationReceiver] Stopped listening');
  }, [updateState]);

  /**
   * Clear the path history
   */
  const clearPath = useCallback(() => {
    setState((prev) => ({
      ...prev,
      path: prev.currentLocation ? [prev.currentLocation] : [],
      distance: 0,
    }));
  }, []);

  // ============================================================================
  // Socket Connection Events
  // ============================================================================

  useEffect(() => {
    // Set up connection status listeners
    const cleanupConnect = onConnect(() => {
      updateState({ isConnected: true });
      console.log('[useLocationReceiver] Socket connected');
    });

    const cleanupDisconnect = onDisconnect((reason) => {
      updateState({ isConnected: false });
      console.log('[useLocationReceiver] Socket disconnected:', reason);
      
      // Attempt to reconnect if we were actively listening
      if (state.status === 'receiving' || state.status === 'listening') {
        updateState({ error: 'Connection lost. Attempting to reconnect...' });
      }
    });

    return () => {
      cleanupConnect();
      cleanupDisconnect();
    };
  }, [state.status, updateState]);

  // ============================================================================
  // Cleanup on Unmount
  // ============================================================================

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // ============================================================================
  // Derived Data (Memoized)
  // ============================================================================

  /**
   * Format speed for display (km/h)
   */
  const formattedSpeed = useMemo(() => {
    const kmh = state.speed * 3.6; // Convert m/s to km/h
    return `${kmh.toFixed(1)} km/h`;
  }, [state.speed]);

  /**
   * Format distance for display
   */
  const formattedDistance = useMemo(() => {
    if (state.distance >= 1000) {
      return `${(state.distance / 1000).toFixed(2)} km`;
    }
    return `${Math.round(state.distance)} m`;
  }, [state.distance]);

  /**
   * Calculate average speed over the entire path
   */
  const averageSpeed = useMemo(() => {
    if (state.path.length < 2) return 0;
    
    const totalDistance = calculateTotalDistance(state.path);
    const timeDiff =
      (state.path[state.path.length - 1].timestamp - state.path[0].timestamp) / 1000;
    
    if (timeDiff === 0) return 0;
    return totalDistance / timeDiff;
  }, [state.path]);

  // ============================================================================
  // Return Hook Values
  // ============================================================================

  return {
    // State
    currentLocation: state.currentLocation,
    previousLocation: state.previousLocation,
    animatedLocation,
    path: state.path,
    speed: state.speed,
    distance: state.distance,
    lastUpdatedAt: state.lastUpdatedAt,
    isConnected: state.isConnected,
    isReceiving: state.status === 'receiving',
    error: state.error,
    
    // Actions
    startListening,
    stopListening,
    clearPath,
    
    // Derived data
    formattedSpeed,
    formattedDistance,
    averageSpeed,
  };
};

export default useLocationReceiver;

