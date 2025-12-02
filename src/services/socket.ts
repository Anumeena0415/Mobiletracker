/**
 * Socket.IO Service Layer
 * Real-time communication with the backend server
 * 
 * This module provides WebSocket connectivity for:
 * - Mobile A: Sending location updates in real-time
 * - Mobile B: Receiving location updates in real-time
 */

import { io, Socket } from 'socket.io-client';
import { LocationPoint, LocationUpdatePayload, ReceivedLocationData, SocketEvents } from '../types';
import { SOCKET_URL } from '../utils/constants';

// ============================================================================
// Socket Instance
// ============================================================================

/**
 * Global socket instance
 * Configured with auto-reconnection and transport options
 */
let socket: Socket | null = null;

/**
 * Connection state tracking
 */
let isConnecting = false;
let connectionAttempts = 0;
const MAX_RECONNECTION_ATTEMPTS = 10;

// ============================================================================
// Socket Configuration
// ============================================================================

/**
 * Default socket configuration options
 */
const socketConfig = {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: MAX_RECONNECTION_ATTEMPTS,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  autoConnect: false,
};

// ============================================================================
// Connection Management
// ============================================================================

/**
 * Initialize and connect the socket
 * Creates a new socket instance if one doesn't exist
 * 
 * @returns Promise that resolves when connected
 */
export const connectSocket = (): Promise<Socket> => {
  return new Promise((resolve, reject) => {
    // Return existing connected socket
    if (socket?.connected) {
      resolve(socket);
      return;
    }

    // Prevent multiple simultaneous connection attempts
    if (isConnecting) {
      const checkConnection = setInterval(() => {
        if (socket?.connected) {
          clearInterval(checkConnection);
          resolve(socket);
        }
      }, 100);
      return;
    }

    isConnecting = true;

    // Create new socket instance
    socket = io(SOCKET_URL, socketConfig);

    // Connection success handler
    socket.on(SocketEvents.CONNECT, () => {
      console.log('[Socket] Connected successfully');
      isConnecting = false;
      connectionAttempts = 0;
      resolve(socket!);
    });

    // Connection error handler
    socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error.message);
      connectionAttempts++;
      
      if (connectionAttempts >= MAX_RECONNECTION_ATTEMPTS) {
        isConnecting = false;
        reject(new Error('Max reconnection attempts reached'));
      }
    });

    // Disconnection handler
    socket.on(SocketEvents.DISCONNECT, (reason) => {
      console.log('[Socket] Disconnected:', reason);
      if (reason === 'io server disconnect') {
        // Server initiated disconnect - attempt to reconnect
        socket?.connect();
      }
    });

    // Generic error handler
    socket.on(SocketEvents.ERROR, (error) => {
      console.error('[Socket] Error:', error);
    });

    // Initiate connection
    socket.connect();

    // Connection timeout
    setTimeout(() => {
      if (!socket?.connected) {
        isConnecting = false;
        reject(new Error('Connection timeout'));
      }
    }, 30000);
  });
};

/**
 * Disconnect the socket
 * Cleans up all listeners and closes the connection
 */
export const disconnectSocket = (): void => {
  if (socket) {
    console.log('[Socket] Disconnecting...');
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    isConnecting = false;
    connectionAttempts = 0;
  }
};

/**
 * Get the current socket instance
 * @returns Socket instance or null if not connected
 */
export const getSocket = (): Socket | null => {
  return socket;
};

/**
 * Check if socket is connected
 * @returns Boolean indicating connection status
 */
export const isSocketConnected = (): boolean => {
  return socket?.connected ?? false;
};

// ============================================================================
// Location Events (Mobile A - Tracker)
// ============================================================================

/**
 * Emit location update to the server
 * Called by Mobile A when tracking is active
 * 
 * @param payload - Location update payload containing coordinates and metadata
 */
export const emitLocationUpdate = (payload: LocationUpdatePayload): void => {
  if (!socket?.connected) {
    console.warn('[Socket] Cannot emit - not connected');
    return;
  }

  socket.emit(SocketEvents.LOCATION_UPDATE, payload);
  console.log('[Socket] Location update emitted:', {
    lat: payload.location.latitude.toFixed(6),
    lng: payload.location.longitude.toFixed(6),
  });
};

/**
 * Start a tracking session
 * Notifies the server that Mobile A is beginning to track
 * 
 * @param deviceId - Device ID of the tracker
 * @param sessionId - Session ID for this tracking session
 */
export const emitSessionStart = (deviceId: string, sessionId: string): void => {
  if (!socket?.connected) {
    console.warn('[Socket] Cannot emit - not connected');
    return;
  }

  socket.emit(SocketEvents.SESSION_START, { deviceId, sessionId });
  console.log('[Socket] Session started:', sessionId);
};

/**
 * End a tracking session
 * Notifies the server that Mobile A has stopped tracking
 * 
 * @param sessionId - Session ID to end
 */
export const emitSessionEnd = (sessionId: string): void => {
  if (!socket?.connected) {
    console.warn('[Socket] Cannot emit - not connected');
    return;
  }

  socket.emit(SocketEvents.SESSION_END, { sessionId });
  console.log('[Socket] Session ended:', sessionId);
};

// ============================================================================
// Location Events (Mobile B - Viewer)
// ============================================================================

/**
 * Subscribe to location updates from a specific tracker
 * Called by Mobile B to start receiving updates
 * 
 * @param trackerId - Device ID of the tracker to follow
 * @param callback - Function to call when location updates are received
 * @returns Unsubscribe function
 */
export const subscribeToLocationUpdates = (
  trackerId: string,
  callback: (data: ReceivedLocationData) => void
): (() => void) => {
  if (!socket) {
    console.warn('[Socket] Cannot subscribe - socket not initialized');
    return () => {};
  }

  // Emit subscription request
  socket.emit(SocketEvents.LOCATION_SUBSCRIBE, { trackerId });
  console.log('[Socket] Subscribed to tracker:', trackerId);

  // Set up listener for location pushes
  const handleLocationPush = (data: ReceivedLocationData) => {
    // Filter updates for the specific tracker we're following
    if (!trackerId || data.senderId === trackerId) {
      callback(data);
    }
  };

  socket.on(SocketEvents.LOCATION_PUSH, handleLocationPush);

  // Return unsubscribe function
  return () => {
    if (socket) {
      socket.off(SocketEvents.LOCATION_PUSH, handleLocationPush);
      socket.emit(SocketEvents.LOCATION_UNSUBSCRIBE, { trackerId });
      console.log('[Socket] Unsubscribed from tracker:', trackerId);
    }
  };
};

/**
 * Join a tracking session as a viewer
 * 
 * @param sessionId - Session ID to join
 * @param viewerId - Device ID of the viewer
 */
export const joinSession = (sessionId: string, viewerId: string): void => {
  if (!socket?.connected) {
    console.warn('[Socket] Cannot join - not connected');
    return;
  }

  socket.emit(SocketEvents.SESSION_JOIN, { sessionId, viewerId });
  console.log('[Socket] Joined session:', sessionId);
};

/**
 * Leave a tracking session
 * 
 * @param sessionId - Session ID to leave
 */
export const leaveSession = (sessionId: string): void => {
  if (!socket?.connected) {
    console.warn('[Socket] Cannot leave - not connected');
    return;
  }

  socket.emit(SocketEvents.SESSION_LEAVE, { sessionId });
  console.log('[Socket] Left session:', sessionId);
};

// ============================================================================
// Connection Event Listeners
// ============================================================================

/**
 * Add a listener for connection events
 * 
 * @param callback - Function to call when connected
 * @returns Cleanup function
 */
export const onConnect = (callback: () => void): (() => void) => {
  if (!socket) return () => {};
  
  socket.on(SocketEvents.CONNECT, callback);
  return () => socket?.off(SocketEvents.CONNECT, callback);
};

/**
 * Add a listener for disconnection events
 * 
 * @param callback - Function to call when disconnected
 * @returns Cleanup function
 */
export const onDisconnect = (callback: (reason: string) => void): (() => void) => {
  if (!socket) return () => {};
  
  socket.on(SocketEvents.DISCONNECT, callback);
  return () => socket?.off(SocketEvents.DISCONNECT, callback);
};

/**
 * Add a listener for error events
 * 
 * @param callback - Function to call when an error occurs
 * @returns Cleanup function
 */
export const onError = (callback: (error: Error) => void): (() => void) => {
  if (!socket) return () => {};
  
  socket.on(SocketEvents.ERROR, callback);
  return () => socket?.off(SocketEvents.ERROR, callback);
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get socket connection status info
 * @returns Object with connection details
 */
export const getConnectionInfo = () => {
  return {
    connected: socket?.connected ?? false,
    id: socket?.id ?? null,
    connectionAttempts,
    isConnecting,
  };
};

// ============================================================================
// Export Socket Instance
// ============================================================================

export { socket };

export default {
  connectSocket,
  disconnectSocket,
  getSocket,
  isSocketConnected,
  emitLocationUpdate,
  emitSessionStart,
  emitSessionEnd,
  subscribeToLocationUpdates,
  joinSession,
  leaveSession,
  onConnect,
  onDisconnect,
  onError,
  getConnectionInfo,
};

