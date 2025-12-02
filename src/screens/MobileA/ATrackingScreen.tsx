/**
 * ATrackingScreen - Mobile A Tracking Screen
 * 
 * Main tracking interface for the Tracker App (Mobile A).
 * Displays current GPS coordinates and tracking controls.
 * Fully responsive for all mobile devices (Android and iOS).
 */

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Alert,
  Animated,
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MobileAStackParamList } from '../../types';
import { Button } from '../../components/Button';
import { Card, StatsCard, StatusCard, InfoCard } from '../../components/Card';
import { useLocationSender } from '../../hooks/useLocationSender';
import { COLORS } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import {
  formatCoordinates,
  formatTimestamp,
  formatDistance,
  calculateTotalDistance,
} from '../../utils/helpers';

// ============================================================================
// Types
// ============================================================================

type ATrackingScreenNavigationProp = NativeStackNavigationProp<
  MobileAStackParamList,
  'ATracking'
>;

interface ATrackingScreenProps {
  navigation: ATrackingScreenNavigationProp;
}

// ============================================================================
// Component
// ============================================================================

const ATrackingScreen: React.FC<ATrackingScreenProps> = ({ navigation }) => {
  // ============================================================================
  // Hooks
  // ============================================================================
  
  const { sw, sf, isSmallDevice, isTablet } = useResponsive();
  
  const {
    status,
    currentLocation,
    locationHistory,
    error,
    isConnected,
    startTracking,
    stopTracking,
    requestPermissions,
    deviceId,
    sessionId,
    lastSentAt,
  } = useLocationSender();

  // Animation for pulsing indicator
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  // ============================================================================
  // Effects
  // ============================================================================

  /**
   * Request permissions on mount
   */
  useEffect(() => {
    requestPermissions();
  }, [requestPermissions]);

  /**
   * Pulsing animation when tracking
   */
  useEffect(() => {
    if (status === 'tracking') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status, pulseAnim]);

  /**
   * Show error alerts
   */
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK' }]);
    }
  }, [error]);

  // ============================================================================
  // Handlers
  // ============================================================================

  /**
   * Handle start tracking button press
   */
  const handleStartTracking = useCallback(async () => {
    await startTracking();
  }, [startTracking]);

  /**
   * Handle stop tracking button press
   */
  const handleStopTracking = useCallback(async () => {
    Alert.alert(
      'Stop Tracking',
      'Are you sure you want to stop sharing your location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Stop',
          style: 'destructive',
          onPress: () => stopTracking(),
        },
      ]
    );
  }, [stopTracking]);

  // ============================================================================
  // Derived Data
  // ============================================================================

  const isTracking = status === 'tracking';
  const isLoading = status === 'starting' || status === 'stopping';
  const totalDistance = calculateTotalDistance(locationHistory);

  // ============================================================================
  // Dynamic Responsive Styles
  // ============================================================================

  const dynamicStyles = {
    scrollContent: {
      paddingHorizontal: sw(isTablet ? 32 : 20),
      paddingBottom: sw(40),
      paddingTop: sw(16),
    },
    statusHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: sw(isSmallDevice ? 16 : 20),
    },
    statusIndicator: {
      width: sw(isSmallDevice ? 10 : 12),
      height: sw(isSmallDevice ? 10 : 12),
      borderRadius: sw(6),
      marginRight: sw(8),
    },
    statusText: {
      fontSize: sf(isSmallDevice ? 11 : 12),
      fontWeight: '700' as const,
      color: COLORS.textSecondary,
      letterSpacing: 2,
    },
    connectionCard: {
      marginBottom: sw(16),
    },
    locationCard: {
      marginBottom: sw(16),
    },
    coordinatesContainer: {
      backgroundColor: COLORS.surfaceVariant,
      borderRadius: sw(12),
      padding: sw(isSmallDevice ? 12 : 16),
    },
    coordinateRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      paddingVertical: sw(8),
    },
    coordinateLabel: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      color: COLORS.textSecondary,
    },
    coordinateValue: {
      fontSize: sf(isSmallDevice ? 16 : 18),
      fontWeight: '700' as const,
      color: COLORS.textPrimary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    coordinateDivider: {
      height: 1,
      backgroundColor: COLORS.border,
      marginVertical: sw(4),
    },
    waitingContainer: {
      paddingVertical: sw(24),
      alignItems: 'center' as const,
    },
    waitingText: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      color: COLORS.textTertiary,
      fontStyle: 'italic' as const,
    },
    statsRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      marginBottom: sw(16),
      gap: sw(isSmallDevice ? 6 : 8),
    },
    statCard: {
      flex: 1,
    },
    sessionCard: {
      marginBottom: sw(16),
    },
    controlsContainer: {
      marginTop: sw(20),
      paddingHorizontal: sw(isSmallDevice ? 8 : 16),
    },
    infoFooter: {
      alignItems: 'center' as const,
      marginTop: sw(24),
      paddingTop: sw(20),
      borderTopWidth: 1,
      borderTopColor: COLORS.borderLight,
    },
    infoText: {
      fontSize: sf(isSmallDevice ? 11 : 12),
      color: COLORS.textTertiary,
      textAlign: 'center' as const,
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
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={dynamicStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Header */}
        <View style={dynamicStyles.statusHeader}>
          <Animated.View
            style={[
              dynamicStyles.statusIndicator,
              {
                backgroundColor: isTracking ? COLORS.success : COLORS.textTertiary,
                transform: [{ scale: isTracking ? pulseAnim : 1 }],
              },
            ]}
          />
          <Text style={dynamicStyles.statusText}>
            {isTracking ? 'TRACKING ACTIVE' : 'TRACKING INACTIVE'}
          </Text>
        </View>

        {/* Connection Status */}
        <StatusCard
          status={isConnected ? 'online' : 'offline'}
          message={isConnected ? 'Connected to server' : 'Not connected to server'}
          style={dynamicStyles.connectionCard}
        />

        {/* Current Location Display */}
        <Card
          title="Current Location"
          subtitle={currentLocation ? formatTimestamp(currentLocation.timestamp) : 'Waiting for GPS...'}
          style={dynamicStyles.locationCard}
          elevation={2}
        >
          {currentLocation ? (
            <View style={dynamicStyles.coordinatesContainer}>
              <View style={dynamicStyles.coordinateRow}>
                <Text style={dynamicStyles.coordinateLabel}>Latitude</Text>
                <Text style={dynamicStyles.coordinateValue}>
                  {currentLocation.latitude.toFixed(6)}°
                </Text>
              </View>
              <View style={dynamicStyles.coordinateDivider} />
              <View style={dynamicStyles.coordinateRow}>
                <Text style={dynamicStyles.coordinateLabel}>Longitude</Text>
                <Text style={dynamicStyles.coordinateValue}>
                  {currentLocation.longitude.toFixed(6)}°
                </Text>
              </View>
            </View>
          ) : (
            <View style={dynamicStyles.waitingContainer}>
              <Text style={dynamicStyles.waitingText}>
                {isTracking ? 'Acquiring GPS signal...' : 'Start tracking to get location'}
              </Text>
            </View>
          )}
        </Card>

        {/* Stats Row */}
        <View style={dynamicStyles.statsRow}>
          <StatsCard
            label="Points"
            value={locationHistory.length}
            icon="📍"
            color={COLORS.accent}
            style={dynamicStyles.statCard}
          />
          <StatsCard
            label="Distance"
            value={totalDistance >= 1000 
              ? `${(totalDistance / 1000).toFixed(1)}km` 
              : `${Math.round(totalDistance)}m`
            }
            icon="📏"
            color={COLORS.secondary}
            style={dynamicStyles.statCard}
          />
          <StatsCard
            label="Updates"
            value={lastSentAt ? 'Live' : '--'}
            icon="📡"
            color={isConnected ? COLORS.success : COLORS.textTertiary}
            style={dynamicStyles.statCard}
          />
        </View>

        {/* Session Info */}
        {sessionId && (
          <InfoCard
            title="Session Details"
            items={[
              { label: 'Session ID', value: sessionId.slice(-8) },
              { label: 'Device ID', value: deviceId.slice(-8) },
              { label: 'Status', value: status.charAt(0).toUpperCase() + status.slice(1) },
            ]}
            style={dynamicStyles.sessionCard}
          />
        )}

        {/* Control Buttons */}
        <View style={dynamicStyles.controlsContainer}>
          {!isTracking ? (
            <Button
              title="Start Sending Location"
              onPress={handleStartTracking}
              variant="primary"
              size="large"
              loading={isLoading}
              disabled={isLoading}
              icon="▶️"
            />
          ) : (
            <Button
              title="Stop"
              onPress={handleStopTracking}
              variant="danger"
              size="large"
              loading={isLoading}
              disabled={isLoading}
              icon="⏹️"
            />
          )}
        </View>

        {/* Info Footer */}
        <View style={dynamicStyles.infoFooter}>
          <Text style={dynamicStyles.infoText}>
            {isTracking
              ? '📡 Your location is being shared in real-time'
              : '🔒 Your location is not being shared'}
          </Text>
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
});

export default ATrackingScreen;
