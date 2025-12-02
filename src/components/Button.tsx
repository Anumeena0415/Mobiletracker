/**
 * Custom Button Component
 * 
 * A reusable, animated button component with multiple variants
 * and sizes. Supports loading states and icons.
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
  Animated,
} from 'react-native';
import { ButtonProps } from '../types';
import { COLORS, SHADOWS } from '../utils/constants';
import { useResponsive } from '../utils/responsive';

// ============================================================================
// Button Component
// ============================================================================

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style,
}) => {
  // Get responsive scaling functions
  const { sw, sf, isSmallDevice } = useResponsive();
  
  // Animation for press feedback
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  /**
   * Handle press in - scale down
   */
  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  }, [scaleAnim]);

  /**
   * Handle press out - scale back up
   */
  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  }, [scaleAnim]);

  /**
   * Get button styles based on variant
   */
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: disabled ? COLORS.textTertiary : COLORS.accent,
        };
      case 'secondary':
        return {
          backgroundColor: disabled ? COLORS.textTertiary : COLORS.secondary,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: sw(2),
          borderColor: disabled ? COLORS.textTertiary : COLORS.accent,
        };
      case 'danger':
        return {
          backgroundColor: disabled ? COLORS.textTertiary : COLORS.error,
        };
      default:
        return {
          backgroundColor: COLORS.accent,
        };
    }
  };

  /**
   * Get text color based on variant
   */
  const getTextColor = (): string => {
    if (disabled) return COLORS.white;
    
    switch (variant) {
      case 'outline':
        return COLORS.accent;
      default:
        return COLORS.white;
    }
  };

  /**
   * Get responsive size styles
   */
  const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (size) {
      case 'small':
        return {
          container: {
            paddingVertical: sw(8),
            paddingHorizontal: sw(16),
            minHeight: sw(36),
          },
          text: {
            fontSize: sf(12),
          },
        };
      case 'large':
        return {
          container: {
            paddingVertical: sw(isSmallDevice ? 16 : 20),
            paddingHorizontal: sw(isSmallDevice ? 24 : 32),
            minHeight: sw(isSmallDevice ? 52 : 60),
          },
          text: {
            fontSize: sf(isSmallDevice ? 16 : 18),
          },
        };
      case 'medium':
      default:
        return {
          container: {
            paddingVertical: sw(12),
            paddingHorizontal: sw(24),
            minHeight: sw(48),
          },
          text: {
            fontSize: sf(16),
          },
        };
    }
  };

  const sizeStyles = getSizeStyles();

  // Responsive button styles
  const responsiveButtonStyles: ViewStyle = {
    borderRadius: sw(12),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...SHADOWS.md,
  };

  return (
    <Animated.View
      style={[
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <TouchableOpacity
        style={[
          responsiveButtonStyles,
          getVariantStyles(),
          sizeStyles.container,
          disabled && styles.disabled,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={getTextColor()}
          />
        ) : (
          <View style={styles.content}>
            {icon && (
              <Text style={[{ marginRight: sw(8), fontSize: sf(18) }, { color: getTextColor() }]}>
                {icon}
              </Text>
            )}
            <Text
              style={[
                styles.text,
                sizeStyles.text,
                { color: getTextColor() },
              ]}
            >
              {title}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.7,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

export default Button;

