/**
 * MapMarker Component
 * 
 * A customizable map marker component for use with react-native-maps.
 * Supports animated positioning for smooth location transitions.
 * Fully responsive for all mobile devices (Android and iOS).
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated as RNAnimated, Platform, Text } from 'react-native';
import { Marker, MarkerAnimated, Callout } from 'react-native-maps';
import { MapMarkerProps, LocationPoint } from '../types';
import { COLORS, SHADOWS } from '../utils/constants';
import { useResponsive } from '../utils/responsive';

// ============================================================================
// MapMarker Component
// ============================================================================

export const MapMarker: React.FC<MapMarkerProps> = ({
  location,
  title = 'Current Location',
  description,
  isAnimated = true,
  markerColor = COLORS.accent,
}) => {
  const { sw, sf, isSmallDevice } = useResponsive();
  
  // Animated values for smooth position transitions
  const latitudeRef = useRef(new RNAnimated.Value(location.latitude));
  const longitudeRef = useRef(new RNAnimated.Value(location.longitude));

  /**
   * Animate to new position when location changes
   */
  useEffect(() => {
    if (isAnimated) {
      RNAnimated.parallel([
        RNAnimated.timing(latitudeRef.current, {
          toValue: location.latitude,
          duration: 500,
          useNativeDriver: false,
        }),
        RNAnimated.timing(longitudeRef.current, {
          toValue: location.longitude,
          duration: 500,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      latitudeRef.current.setValue(location.latitude);
      longitudeRef.current.setValue(location.longitude);
    }
  }, [location.latitude, location.longitude, isAnimated]);

  // Responsive marker sizes
  const markerSize = sw(isSmallDevice ? 44 : 50);
  const pulseSize = sw(isSmallDevice ? 36 : 40);
  const dotSize = sw(isSmallDevice ? 20 : 24);
  const innerDotSize = sw(isSmallDevice ? 8 : 10);

  /**
   * Custom marker design - Pulsing dot with outer ring
   */
  const renderCustomMarker = () => (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center',
      width: markerSize,
      height: markerSize,
    }}>
      {/* Outer pulse ring */}
      <View style={{
        position: 'absolute',
        width: pulseSize,
        height: pulseSize,
        borderRadius: pulseSize / 2,
        borderWidth: sw(3),
        borderColor: markerColor,
        opacity: 0.3,
      }} />
      {/* Inner dot */}
      <View style={{
        width: dotSize,
        height: dotSize,
        borderRadius: dotSize / 2,
        backgroundColor: markerColor,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.md,
      }}>
        <View style={{
          width: innerDotSize,
          height: innerDotSize,
          borderRadius: innerDotSize / 2,
          backgroundColor: COLORS.white,
        }} />
      </View>
    </View>
  );

  // For animated markers
  if (isAnimated && Platform.OS !== 'web') {
    return (
      <MarkerAnimated
        coordinate={{
          latitude: location.latitude,
          longitude: location.longitude,
        }}
        title={title}
        description={description}
        anchor={{ x: 0.5, y: 0.5 }}
      >
        {renderCustomMarker()}
        {(title || description) && (
          <Callout>
            <View style={{
              padding: sw(8),
              minWidth: sw(120),
              maxWidth: sw(200),
            }}>
              {title && (
                <Text style={{
                  fontWeight: '700',
                  fontSize: sf(14),
                  color: COLORS.textPrimary,
                  marginBottom: sw(4),
                }}>{title}</Text>
              )}
              {description && (
                <Text style={{
                  fontSize: sf(12),
                  color: COLORS.textSecondary,
                }}>{description}</Text>
              )}
            </View>
          </Callout>
        )}
      </MarkerAnimated>
    );
  }

  // Regular marker for non-animated or web
  return (
    <Marker
      coordinate={{
        latitude: location.latitude,
        longitude: location.longitude,
      }}
      title={title}
      description={description}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      {renderCustomMarker()}
    </Marker>
  );
};

// ============================================================================
// Additional Marker Variants
// ============================================================================

/**
 * Tracker Marker - Used to show the tracker's position (Mobile A)
 */
interface TrackerMarkerProps {
  location: LocationPoint;
  isActive?: boolean;
}

export const TrackerMarker: React.FC<TrackerMarkerProps> = ({
  location,
  isActive = true,
}) => {
  const { sw, isSmallDevice } = useResponsive();
  const pulseAnim = useRef(new RNAnimated.Value(1)).current;

  useEffect(() => {
    if (isActive) {
      // Pulsing animation when active
      RNAnimated.loop(
        RNAnimated.sequence([
          RNAnimated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          RNAnimated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive, pulseAnim]);

  // Responsive sizes
  const containerSize = sw(isSmallDevice ? 52 : 60);
  const pulseSize = sw(isSmallDevice ? 44 : 50);
  const dotSize = sw(isSmallDevice ? 24 : 28);
  const innerDotSize = sw(isSmallDevice ? 10 : 12);

  return (
    <Marker
      coordinate={{
        latitude: location.latitude,
        longitude: location.longitude,
      }}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      <View style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: containerSize,
        height: containerSize,
      }}>
        <RNAnimated.View
          style={{
            position: 'absolute',
            width: pulseSize,
            height: pulseSize,
            borderRadius: pulseSize / 2,
            backgroundColor: COLORS.mapMarkerA,
            transform: [{ scale: pulseAnim }],
            opacity: pulseAnim.interpolate({
              inputRange: [1, 1.3],
              outputRange: [0.6, 0],
            }),
          }}
        />
        <View
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: isActive ? COLORS.mapMarkerA : COLORS.textTertiary,
            alignItems: 'center',
            justifyContent: 'center',
            ...SHADOWS.lg,
          }}
        >
          <View style={{
            width: innerDotSize,
            height: innerDotSize,
            borderRadius: innerDotSize / 2,
            backgroundColor: COLORS.white,
          }} />
        </View>
      </View>
    </Marker>
  );
};

/**
 * Start Marker - Used to show the starting point of a path
 */
interface PathMarkerProps {
  location: LocationPoint;
  type: 'start' | 'end';
}

export const PathMarker: React.FC<PathMarkerProps> = ({ location, type }) => {
  const { sw, sf, isSmallDevice } = useResponsive();
  
  const color = type === 'start' ? COLORS.success : COLORS.error;
  const label = type === 'start' ? 'S' : 'E';

  // Responsive sizes
  const pinSize = sw(isSmallDevice ? 24 : 28);
  const stemWidth = sw(isSmallDevice ? 2 : 3);
  const stemHeight = sw(isSmallDevice ? 10 : 12);

  return (
    <Marker
      coordinate={{
        latitude: location.latitude,
        longitude: location.longitude,
      }}
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={{ alignItems: 'center' }}>
        <View style={{
          width: pinSize,
          height: pinSize,
          borderRadius: pinSize / 2,
          backgroundColor: color,
          alignItems: 'center',
          justifyContent: 'center',
          ...SHADOWS.md,
        }}>
          <Text style={{
            color: COLORS.white,
            fontSize: sf(isSmallDevice ? 10 : 12),
            fontWeight: '800',
          }}>{label}</Text>
        </View>
        <View style={{
          width: stemWidth,
          height: stemHeight,
          backgroundColor: color,
          marginTop: sw(-2),
        }} />
      </View>
    </Marker>
  );
};

// ============================================================================
// Static Styles (reserved for non-responsive elements)
// ============================================================================

const styles = StyleSheet.create({
  // Reserved for any static styles if needed
});

export default MapMarker;
