/**
 * Card Component
 * 
 * A reusable card container component with optional title,
 * subtitle, and press functionality. Uses elevation for
 * depth and shadow effects.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { CardProps } from '../types';
import { COLORS, SHADOWS } from '../utils/constants';
import { useResponsive } from '../utils/responsive';

// ============================================================================
// Card Component
// ============================================================================

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  children,
  style,
  onPress,
  elevation = 2,
}) => {
  const { sw, sf } = useResponsive();
  
  /**
   * Get shadow styles based on elevation
   */
  const getElevationStyle = (): ViewStyle => {
    switch (elevation) {
      case 0:
        return {};
      case 1:
        return SHADOWS.sm;
      case 2:
        return SHADOWS.md;
      case 3:
        return SHADOWS.lg;
      default:
        return SHADOWS.xl;
    }
  };

  // Responsive card styles
  const cardStyle: ViewStyle = {
    backgroundColor: COLORS.surface,
    borderRadius: sw(16),
    padding: sw(16),
    marginVertical: sw(8),
  };

  const headerStyle: ViewStyle = {
    marginBottom: sw(12),
    paddingBottom: sw(8),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  };

  /**
   * Render card content
   */
  const renderContent = () => (
    <>
      {(title || subtitle) && (
        <View style={headerStyle}>
          {title && (
            <Text style={{
              fontSize: sf(18),
              fontWeight: '700',
              color: COLORS.textPrimary,
              marginBottom: sw(4),
            }}>
              {title}
            </Text>
          )}
          {subtitle && (
            <Text style={{
              fontSize: sf(12),
              color: COLORS.textSecondary,
              lineHeight: sf(12) * 1.4,
            }}>
              {subtitle}
            </Text>
          )}
        </View>
      )}
      <View>{children}</View>
    </>
  );

  // If onPress is provided, wrap in TouchableOpacity
  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, getElevationStyle(), style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {renderContent()}
      </TouchableOpacity>
    );
  }

  // Otherwise, render as a regular View
  return (
    <View style={[cardStyle, getElevationStyle(), style]}>
      {renderContent()}
    </View>
  );
};

// ============================================================================
// Specialized Card Variants
// ============================================================================

/**
 * Stats Card - For displaying numeric statistics
 */
interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
  style?: ViewStyle;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon,
  color = COLORS.accent,
  style,
}) => {
  const { sw, sf, isSmallDevice } = useResponsive();
  
  return (
    <Card style={[{ alignItems: 'center', padding: sw(isSmallDevice ? 12 : 16), minWidth: sw(90) }, style]} elevation={1}>
      <View style={{ alignItems: 'center' }}>
        {icon && (
          <Text style={{ fontSize: sf(isSmallDevice ? 20 : 24), marginBottom: sw(4), color }}>{icon}</Text>
        )}
        <Text style={{ fontSize: sf(isSmallDevice ? 18 : 24), fontWeight: '800', letterSpacing: -0.5, color }}>{value}</Text>
        <Text style={{
          fontSize: sf(isSmallDevice ? 9 : 10),
          color: COLORS.textTertiary,
          textTransform: 'uppercase',
          letterSpacing: 1,
          marginTop: sw(4),
        }}>{label}</Text>
      </View>
    </Card>
  );
};

/**
 * Info Card - For displaying key-value information
 */
interface InfoCardProps {
  items: Array<{ label: string; value: string }>;
  title?: string;
  style?: ViewStyle;
}

export const InfoCard: React.FC<InfoCardProps> = ({
  items,
  title,
  style,
}) => {
  const { sw, sf } = useResponsive();
  
  return (
    <Card title={title} style={[{ padding: sw(16) }, style]} elevation={2}>
      {items.map((item, index) => (
        <View
          key={item.label}
          style={[
            {
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: sw(8),
            },
            index < items.length - 1 && {
              borderBottomWidth: 1,
              borderBottomColor: COLORS.borderLight,
            },
          ]}
        >
          <Text style={{ fontSize: sf(14), color: COLORS.textSecondary }}>{item.label}</Text>
          <Text style={{
            fontSize: sf(14),
            color: COLORS.textPrimary,
            fontWeight: '600',
            fontFamily: 'monospace',
          }}>{item.value}</Text>
        </View>
      ))}
    </Card>
  );
};

/**
 * Status Card - For displaying status with indicator
 */
interface StatusCardProps {
  status: 'online' | 'offline' | 'tracking' | 'stopped';
  message: string;
  style?: ViewStyle;
}

export const StatusCard: React.FC<StatusCardProps> = ({
  status,
  message,
  style,
}) => {
  const { sw, sf } = useResponsive();
  
  const getStatusColor = () => {
    switch (status) {
      case 'online':
      case 'tracking':
        return COLORS.success;
      case 'offline':
      case 'stopped':
        return COLORS.error;
      default:
        return COLORS.textTertiary;
    }
  };

  return (
    <Card style={[{ padding: sw(12) }, style]} elevation={1}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: sw(12),
            height: sw(12),
            borderRadius: sw(6),
            marginRight: sw(8),
            backgroundColor: getStatusColor(),
          }}
        />
        <Text style={{ fontSize: sf(14), color: COLORS.textSecondary, flex: 1 }}>{message}</Text>
      </View>
    </Card>
  );
};

// ============================================================================
// Styles (minimal - most styles are now responsive inline)
// ============================================================================

const styles = StyleSheet.create({
  // Reserved for any static styles if needed
});

export default Card;

