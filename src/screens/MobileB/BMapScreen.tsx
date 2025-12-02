/**
 * BMapScreen - Mobile B Map Screen
 * 
 * Main map interface for the Viewer App (Mobile B).
 * Displays live location tracking with animated marker and polyline path.
 * Fully responsive for all mobile devices (Android and iOS).
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  TouchableOpacity,
  Platform,
} from 'react-native';
import MapView, { Polyline, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MobileBStackParamList, LocationPoint } from '../../types';
import { MapMarker, TrackerMarker, PathMarker } from '../../components/MapMarker';
import { Card, StatsCard, StatusCard } from '../../components/Card';
import { Button } from '../../components/Button';
import { useLocationReceiver } from '../../hooks/useLocationReceiver';
import { COLORS, DEFAULT_MAP_REGION, MAP_ANIMATION_DURATION } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { formatTimestamp, formatCoordinates } from '../../utils/helpers';

// ============================================================================
// Types
// ============================================================================

type BMapScreenNavigationProp = NativeStackNavigationProp<
  MobileBStackParamList,
  'BMap'
>;

interface BMapScreenProps {
  navigation: BMapScreenNavigationProp;
}

// ============================================================================
// Component
// ============================================================================

const BMapScreen: React.FC<BMapScreenProps> = ({ navigation }) => {
  // ============================================================================
  // Hooks
  // ============================================================================

  const { width, height, sw, sf, isSmallDevice, isTablet, isLandscape } = useResponsive();
  
  // ============================================================================
  // State & Refs
  // ============================================================================
  
  const mapRef = useRef<MapView>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const statsAnimation = useRef(new Animated.Value(1)).current;

  // ============================================================================
  // Location Receiver Hook
  // ============================================================================
  
  const {
    currentLocation,
    animatedLocation,
    path,
    speed,
    distance,
    lastUpdatedAt,
    isConnected,
    isReceiving,
    error,
    startListening,
    stopListening,
    clearPath,
    formattedSpeed,
    formattedDistance,
  } = useLocationReceiver();

  // ============================================================================
  // Effects
  // ============================================================================

  /**
   * Start listening for location updates on mount
   */
  useEffect(() => {
    startListening();
    
    return () => {
      stopListening();
    };
  }, [startListening, stopListening]);

  /**
   * Auto-center map when new location received (if following)
   */
  useEffect(() => {
    if (isFollowing && animatedLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: animatedLocation.latitude,
          longitude: animatedLocation.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        MAP_ANIMATION_DURATION
      );
    }
  }, [animatedLocation, isFollowing]);

  /**
   * Animate stats panel
   */
  useEffect(() => {
    Animated.timing(statsAnimation, {
      toValue: showStats ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showStats, statsAnimation]);

  // ============================================================================
  // Handlers
  // ============================================================================

  /**
   * Toggle follow mode
   */
  const toggleFollow = useCallback(() => {
    setIsFollowing((prev) => !prev);
  }, []);

  /**
   * Toggle stats panel visibility
   */
  const toggleStats = useCallback(() => {
    setShowStats((prev) => !prev);
  }, []);

  /**
   * Center map on current location
   */
  const centerOnLocation = useCallback(() => {
    if (animatedLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: animatedLocation.latitude,
          longitude: animatedLocation.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        MAP_ANIMATION_DURATION
      );
      setIsFollowing(true);
    }
  }, [animatedLocation]);

  /**
   * Handle map region change (user interaction)
   */
  const handleRegionChangeComplete = useCallback((region: Region) => {
    // If user manually moves the map, disable auto-follow
    // This is handled by the onPanDrag event instead
  }, []);

  /**
   * Handle map pan (user dragging)
   */
  const handleMapPan = useCallback(() => {
    if (isFollowing) {
      setIsFollowing(false);
    }
  }, [isFollowing]);

  // ============================================================================
  // Render Helpers
  // ============================================================================

  /**
   * Get the region to display
   */
  const getMapRegion = () => {
    if (animatedLocation) {
      return {
        latitude: animatedLocation.latitude,
        longitude: animatedLocation.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };
    }
    return DEFAULT_MAP_REGION;
  };

  /**
   * Get polyline coordinates from path
   */
  const getPolylineCoordinates = () => {
    return path.map((point) => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));
  };

  // ============================================================================
  // Dynamic Responsive Styles
  // ============================================================================

  const dynamicStyles = {
    // Status Overlay
    statusOverlay: {
      position: 'absolute' as const,
      top: sw(isSmallDevice ? 50 : 60) + (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0),
      left: sw(16),
      right: sw(16),
      alignItems: 'flex-start' as const,
    },
    connectionBadge: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: sw(isSmallDevice ? 10 : 12),
      paddingVertical: sw(isSmallDevice ? 6 : 8),
      borderRadius: sw(20),
    },
    connectionDot: {
      width: sw(isSmallDevice ? 6 : 8),
      height: sw(isSmallDevice ? 6 : 8),
      borderRadius: sw(4),
      backgroundColor: COLORS.white,
      marginRight: sw(8),
    },
    connectionText: {
      fontSize: sf(isSmallDevice ? 10 : 11),
      fontWeight: '700' as const,
      color: COLORS.white,
      letterSpacing: 1,
    },

    // Map Controls
    mapControls: {
      position: 'absolute' as const,
      right: sw(16),
      top: sw(isSmallDevice ? 110 : 130) + (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0),
      gap: sw(8),
    },
    controlButton: {
      width: sw(isSmallDevice ? 40 : 48),
      height: sw(isSmallDevice ? 40 : 48),
      borderRadius: sw(12),
      backgroundColor: COLORS.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: sw(2) },
      shadowOpacity: 0.1,
      shadowRadius: sw(4),
      elevation: 3,
    },
    controlButtonActive: {
      backgroundColor: COLORS.primary,
    },
    controlIcon: {
      fontSize: sf(isSmallDevice ? 16 : 20),
    },

    // Stats Panel
    statsPanel: {
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: COLORS.surface,
      borderTopLeftRadius: sw(isSmallDevice ? 20 : 24),
      borderTopRightRadius: sw(isSmallDevice ? 20 : 24),
      padding: sw(isSmallDevice ? 16 : 20),
      paddingBottom: sw(isSmallDevice ? 24 : 32),
      shadowColor: '#000',
      shadowOffset: { width: 0, height: sw(-4) },
      shadowOpacity: 0.1,
      shadowRadius: sw(12),
      elevation: 10,
    },
    statsHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      marginBottom: sw(16),
    },
    statsTitle: {
      fontSize: sf(isSmallDevice ? 16 : 18),
      fontWeight: '700' as const,
      color: COLORS.textPrimary,
    },
    statsTimestamp: {
      fontSize: sf(isSmallDevice ? 10 : 11),
      color: COLORS.textTertiary,
    },
    statsGrid: {
      flexDirection: 'row' as const,
      justifyContent: 'space-around' as const,
      marginBottom: sw(16),
    },
    statItem: {
      alignItems: 'center' as const,
      flex: 1,
    },
    statIcon: {
      fontSize: sf(isSmallDevice ? 20 : 24),
      marginBottom: sw(4),
    },
    statValue: {
      fontSize: sf(isSmallDevice ? 18 : 20),
      fontWeight: '800' as const,
      color: COLORS.textPrimary,
      letterSpacing: -0.5,
    },
    statLabel: {
      fontSize: sf(isSmallDevice ? 9 : 10),
      color: COLORS.textTertiary,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
      marginTop: sw(4),
    },
    coordinatesContainer: {
      backgroundColor: COLORS.surfaceVariant,
      padding: sw(isSmallDevice ? 10 : 12),
      borderRadius: sw(12),
      marginTop: sw(8),
    },
    coordinatesLabel: {
      fontSize: sf(isSmallDevice ? 9 : 10),
      color: COLORS.textTertiary,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
      marginBottom: sw(4),
    },
    coordinatesValue: {
      fontSize: sf(isSmallDevice ? 12 : 14),
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
      color: COLORS.textPrimary,
      fontWeight: '600' as const,
    },

    // Waiting Overlay
    waitingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(248, 250, 252, 0.95)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    waitingContent: {
      alignItems: 'center' as const,
      padding: sw(32),
    },
    waitingIcon: {
      fontSize: sf(isSmallDevice ? 48 : 64),
      marginBottom: sw(20),
    },
    waitingTitle: {
      fontSize: sf(isSmallDevice ? 20 : 24),
      fontWeight: '800' as const,
      color: COLORS.textPrimary,
      marginBottom: sw(8),
    },
    waitingSubtitle: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      color: COLORS.textSecondary,
      textAlign: 'center' as const,
      maxWidth: sw(280),
      lineHeight: sf(isSmallDevice ? 13 : 14) * 1.5,
    },
    waitingIndicator: {
      flexDirection: 'row' as const,
      marginTop: sw(24),
      gap: sw(8),
    },
    waitingDot: {
      width: sw(isSmallDevice ? 10 : 12),
      height: sw(isSmallDevice ? 10 : 12),
      borderRadius: sw(6),
      backgroundColor: COLORS.accent,
      opacity: 0.3,
    },
    waitingDotDelay1: {
      opacity: 0.6,
    },
    waitingDotDelay2: {
      opacity: 1,
    },
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor={COLORS.background}
        translucent={Platform.OS === 'android'}
      />
      
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={{ flex: 1, width, height }}
        provider={PROVIDER_GOOGLE}
        initialRegion={getMapRegion()}
        onPanDrag={handleMapPan}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        showsScale={true}
        mapType="standard"
      >
        {/* Path Polyline */}
        {path.length > 1 && (
          <Polyline
            coordinates={getPolylineCoordinates()}
            strokeColor={COLORS.mapPolyline}
            strokeWidth={sw(4)}
            lineDashPattern={[0]}
            lineJoin="round"
            lineCap="round"
          />
        )}

        {/* Start Marker */}
        {path.length > 0 && (
          <PathMarker location={path[0]} type="start" />
        )}

        {/* Current Location Marker */}
        {animatedLocation && (
          <TrackerMarker
            location={animatedLocation}
            isActive={isReceiving}
          />
        )}
      </MapView>

      {/* Connection Status Overlay */}
      <View style={dynamicStyles.statusOverlay}>
        <View
          style={[
            dynamicStyles.connectionBadge,
            { backgroundColor: isConnected ? COLORS.success : COLORS.error },
          ]}
        >
          <View style={dynamicStyles.connectionDot} />
          <Text style={dynamicStyles.connectionText}>
            {isConnected ? (isReceiving ? 'LIVE' : 'CONNECTED') : 'DISCONNECTED'}
          </Text>
        </View>
      </View>

      {/* Map Controls */}
      <View style={dynamicStyles.mapControls}>
        <TouchableOpacity
          style={[
            dynamicStyles.controlButton,
            isFollowing && dynamicStyles.controlButtonActive,
          ]}
          onPress={toggleFollow}
        >
          <Text style={dynamicStyles.controlIcon}>🎯</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={dynamicStyles.controlButton}
          onPress={centerOnLocation}
        >
          <Text style={dynamicStyles.controlIcon}>📍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={dynamicStyles.controlButton}
          onPress={clearPath}
        >
          <Text style={dynamicStyles.controlIcon}>🗑️</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            dynamicStyles.controlButton,
            showStats && dynamicStyles.controlButtonActive,
          ]}
          onPress={toggleStats}
        >
          <Text style={dynamicStyles.controlIcon}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Panel */}
      <Animated.View
        style={[
          dynamicStyles.statsPanel,
          {
            transform: [
              {
                translateY: statsAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [sw(200), 0],
                }),
              },
            ],
            opacity: statsAnimation,
          },
        ]}
      >
        <View style={dynamicStyles.statsHeader}>
          <Text style={dynamicStyles.statsTitle}>Live Stats</Text>
          {lastUpdatedAt && (
            <Text style={dynamicStyles.statsTimestamp}>
              Updated: {formatTimestamp(lastUpdatedAt)}
            </Text>
          )}
        </View>

        <View style={dynamicStyles.statsGrid}>
          {/* Speed */}
          <View style={dynamicStyles.statItem}>
            <Text style={dynamicStyles.statIcon}>⚡</Text>
            <Text style={dynamicStyles.statValue}>{formattedSpeed}</Text>
            <Text style={dynamicStyles.statLabel}>Speed</Text>
          </View>

          {/* Distance */}
          <View style={dynamicStyles.statItem}>
            <Text style={dynamicStyles.statIcon}>📏</Text>
            <Text style={dynamicStyles.statValue}>{formattedDistance}</Text>
            <Text style={dynamicStyles.statLabel}>Distance</Text>
          </View>

          {/* Points */}
          <View style={dynamicStyles.statItem}>
            <Text style={dynamicStyles.statIcon}>📍</Text>
            <Text style={dynamicStyles.statValue}>{path.length}</Text>
            <Text style={dynamicStyles.statLabel}>Points</Text>
          </View>
        </View>

        {/* Coordinates */}
        {animatedLocation && (
          <View style={dynamicStyles.coordinatesContainer}>
            <Text style={dynamicStyles.coordinatesLabel}>Current Position</Text>
            <Text style={dynamicStyles.coordinatesValue}>
              {formatCoordinates(animatedLocation)}
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Waiting Overlay */}
      {!animatedLocation && (
        <View style={dynamicStyles.waitingOverlay}>
          <View style={dynamicStyles.waitingContent}>
            <Text style={dynamicStyles.waitingIcon}>📡</Text>
            <Text style={dynamicStyles.waitingTitle}>Waiting for Tracker</Text>
            <Text style={dynamicStyles.waitingSubtitle}>
              {isConnected
                ? 'Connected to server, waiting for location updates...'
                : 'Connecting to server...'}
            </Text>
            <View style={dynamicStyles.waitingIndicator}>
              <View style={dynamicStyles.waitingDot} />
              <View style={[dynamicStyles.waitingDot, dynamicStyles.waitingDotDelay1]} />
              <View style={[dynamicStyles.waitingDot, dynamicStyles.waitingDotDelay2]} />
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

// ============================================================================
// Static Styles (non-responsive)
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});

export default BMapScreen;
