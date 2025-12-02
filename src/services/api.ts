/**
 * API Service Layer
 * Centralized HTTP client for backend communication
 * 
 * This module provides a configured axios instance and API methods
 * for interacting with the backend server.
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  LocationPoint,
  LocationUpdatePayload,
} from '../types';
import { API_BASE_URL, API_TIMEOUT } from '../utils/constants';

// ============================================================================
// Axios Instance Configuration
// ============================================================================

/**
 * Create and configure the axios instance
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ============================================================================
// Request Interceptor
// ============================================================================

/**
 * Add auth token to requests if available
 */
apiClient.interceptors.request.use(
  (config) => {
    // TODO: Get token from secure storage
    const token = null; // await SecureStore.getItemAsync('authToken');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================================
// Response Interceptor
// ============================================================================

/**
 * Handle response errors globally
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    // Handle specific error codes
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Handle unauthorized - clear token, redirect to login
          console.warn('Unauthorized access - clearing session');
          break;
        case 403:
          console.warn('Forbidden access');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('API Error:', error.response.status);
      }
    } else if (error.request) {
      console.error('Network error - no response received');
    }
    
    return Promise.reject(error);
  }
);

// ============================================================================
// API Methods
// ============================================================================

/**
 * Authentication APIs
 */
export const authApi = {
  /**
   * Login with username and password
   * @param credentials - Login credentials
   * @returns Promise with login response
   */
  login: async (credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      // Dummy implementation - replace with actual API call
      // const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
      // return response.data;
      
      // Simulated response for development
      return {
        success: true,
        data: {
          token: 'dummy_token_' + Date.now(),
          userId: 'user_' + Math.random().toString(36).substr(2, 9),
          deviceId: 'device_' + Math.random().toString(36).substr(2, 9),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Login failed. Please check your credentials.',
      };
    }
  },

  /**
   * Logout current user
   * @returns Promise with logout response
   */
  logout: async (): Promise<ApiResponse<void>> => {
    try {
      // const response = await apiClient.post<ApiResponse<void>>('/auth/logout');
      // return response.data;
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Logout failed.',
      };
    }
  },

  /**
   * Refresh authentication token
   * @returns Promise with new token
   */
  refreshToken: async (): Promise<ApiResponse<{ token: string }>> => {
    try {
      // const response = await apiClient.post('/auth/refresh');
      // return response.data;
      
      return {
        success: true,
        data: { token: 'refreshed_token_' + Date.now() },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Token refresh failed.',
      };
    }
  },
};

/**
 * Location APIs
 */
export const locationApi = {
  /**
   * Update location on the server
   * Used as a backup/fallback when socket is unavailable
   * 
   * @param payload - Location update payload
   * @returns Promise with update response
   */
  updateLocation: async (payload: LocationUpdatePayload): Promise<ApiResponse<void>> => {
    try {
      // const response = await apiClient.post<ApiResponse<void>>('/location/update', payload);
      // return response.data;
      
      console.log('[API] Location update:', payload);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update location.',
      };
    }
  },

  /**
   * Get the latest location for a specific device
   * Fallback method when socket is unavailable
   * 
   * @param deviceId - Target device ID
   * @returns Promise with location data
   */
  getLocation: async (deviceId: string): Promise<ApiResponse<LocationPoint>> => {
    try {
      // const response = await apiClient.get<ApiResponse<LocationPoint>>(`/location/${deviceId}`);
      // return response.data;
      
      // Simulated response
      return {
        success: true,
        data: {
          latitude: 37.7749 + (Math.random() - 0.5) * 0.01,
          longitude: -122.4194 + (Math.random() - 0.5) * 0.01,
          timestamp: Date.now(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to get location.',
      };
    }
  },

  /**
   * Get location history for a device
   * 
   * @param deviceId - Target device ID
   * @param limit - Maximum number of points to retrieve
   * @returns Promise with location history
   */
  getLocationHistory: async (
    deviceId: string,
    limit: number = 100
  ): Promise<ApiResponse<LocationPoint[]>> => {
    try {
      // const response = await apiClient.get<ApiResponse<LocationPoint[]>>(
      //   `/location/${deviceId}/history`,
      //   { params: { limit } }
      // );
      // return response.data;
      
      // Simulated response - generate some history points
      const history: LocationPoint[] = [];
      let lat = 37.7749;
      let lng = -122.4194;
      const now = Date.now();
      
      for (let i = 0; i < Math.min(limit, 10); i++) {
        lat += (Math.random() - 0.5) * 0.001;
        lng += (Math.random() - 0.5) * 0.001;
        history.push({
          latitude: lat,
          longitude: lng,
          timestamp: now - (10 - i) * 2000,
        });
      }
      
      return { success: true, data: history };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to get location history.',
      };
    }
  },
};

/**
 * Session APIs
 */
export const sessionApi = {
  /**
   * Start a new tracking session
   * 
   * @param deviceId - Device starting the session
   * @returns Promise with session ID
   */
  startSession: async (deviceId: string): Promise<ApiResponse<{ sessionId: string }>> => {
    try {
      // const response = await apiClient.post<ApiResponse<{ sessionId: string }>>('/session/start', { deviceId });
      // return response.data;
      
      return {
        success: true,
        data: { sessionId: 'session_' + Date.now() },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to start session.',
      };
    }
  },

  /**
   * End an active tracking session
   * 
   * @param sessionId - Session to end
   * @returns Promise with end session response
   */
  endSession: async (sessionId: string): Promise<ApiResponse<void>> => {
    try {
      // const response = await apiClient.post<ApiResponse<void>>('/session/end', { sessionId });
      // return response.data;
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to end session.',
      };
    }
  },

  /**
   * Join an existing session as a viewer
   * 
   * @param sessionId - Session to join
   * @param deviceId - Viewer's device ID
   * @returns Promise with join response
   */
  joinSession: async (
    sessionId: string,
    deviceId: string
  ): Promise<ApiResponse<{ joined: boolean }>> => {
    try {
      // const response = await apiClient.post<ApiResponse<{ joined: boolean }>>('/session/join', {
      //   sessionId,
      //   deviceId,
      // });
      // return response.data;
      
      return {
        success: true,
        data: { joined: true },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to join session.',
      };
    }
  },
};

// ============================================================================
// Export Default API Client
// ============================================================================

export default apiClient;

