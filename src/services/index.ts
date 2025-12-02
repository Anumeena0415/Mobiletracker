/**
 * Services Index
 * 
 * Re-exports all service modules for easy importing
 */

// API Service
export {
  default as apiClient,
  authApi,
  locationApi,
  sessionApi,
} from './api';

// Socket Service
export {
  socket,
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
  default as socketService,
} from './socket';

// Location Service
export {
  requestForegroundPermission,
  requestBackgroundPermission,
  requestAllPermissions,
  checkPermissions,
  getCurrentLocation,
  getLastKnownLocation,
  startLocationWatch,
  stopLocationWatch,
  defineBackgroundLocationTask,
  startBackgroundLocationTracking,
  stopBackgroundLocationTracking,
  isBackgroundTrackingActive,
  getDistance,
  getSpeed,
  isGpsEnabled,
  calculatePathDistance,
  calculateAverageSpeed,
  default as locationService,
} from './location';

