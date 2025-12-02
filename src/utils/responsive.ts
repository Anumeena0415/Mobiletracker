/**
 * Responsive Utilities
 * 
 * Provides scaling functions and hooks for making the app
 * fully responsive across all mobile devices (Android and iOS).
 * 
 * Supports:
 * - Small phones (< 360dp width)
 * - Regular phones (360-414dp width)
 * - Large phones (414-480dp width)
 * - Tablets (> 480dp width)
 */

import { Dimensions, PixelRatio, Platform, ScaledSize } from 'react-native';
import { useState, useEffect, useCallback } from 'react';

// ============================================================================
// Base Design Dimensions
// ============================================================================

/**
 * Base dimensions used in design (iPhone 11/12 standard)
 * All scaling is relative to these values
 */
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// ============================================================================
// Screen Dimension Getters
// ============================================================================

/**
 * Get current window dimensions
 */
export const getWindowDimensions = (): ScaledSize => {
  return Dimensions.get('window');
};

/**
 * Get current screen dimensions (including status bar area)
 */
export const getScreenDimensions = (): ScaledSize => {
  return Dimensions.get('screen');
};

// ============================================================================
// Scaling Functions
// ============================================================================

/**
 * Scale a value based on screen width
 * @param size - The size to scale (based on 375 width design)
 * @returns Scaled size for current device
 */
export const scaleWidth = (size: number): number => {
  const { width } = getWindowDimensions();
  const scale = width / BASE_WIDTH;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Scale a value based on screen height
 * @param size - The size to scale (based on 812 height design)
 * @returns Scaled size for current device
 */
export const scaleHeight = (size: number): number => {
  const { height } = getWindowDimensions();
  const scale = height / BASE_HEIGHT;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Scale font size with consideration for readability
 * Uses a moderate scaling factor to prevent fonts from becoming too small/large
 * @param size - The font size to scale
 * @returns Scaled font size
 */
export const scaleFontSize = (size: number): number => {
  const { width } = getWindowDimensions();
  const scale = width / BASE_WIDTH;
  // Use a more moderate scale factor for fonts (0.5 weight towards 1)
  const moderatedScale = (scale + 1) / 2;
  const newSize = size * moderatedScale;
  
  // Ensure minimum and maximum font sizes for readability
  const minSize = size * 0.8;
  const maxSize = size * 1.3;
  
  return Math.round(
    PixelRatio.roundToNearestPixel(
      Math.max(minSize, Math.min(maxSize, newSize))
    )
  );
};

/**
 * Scale a value moderately (average of width and height scaling)
 * Good for elements that should scale proportionally
 * @param size - The size to scale
 * @returns Scaled size
 */
export const scale = (size: number): number => {
  const { width, height } = getWindowDimensions();
  const scaleX = width / BASE_WIDTH;
  const scaleY = height / BASE_HEIGHT;
  const moderatedScale = (scaleX + scaleY) / 2;
  const newSize = size * moderatedScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Scale with a maximum limit
 * @param size - The size to scale
 * @param maxScale - Maximum scale factor (default 1.5)
 * @returns Scaled size with limit
 */
export const scaleLimited = (size: number, maxScale: number = 1.5): number => {
  const { width } = getWindowDimensions();
  const rawScale = width / BASE_WIDTH;
  const limitedScale = Math.min(rawScale, maxScale);
  const newSize = size * limitedScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// ============================================================================
// Responsive Value Helpers
// ============================================================================

/**
 * Get value based on screen width breakpoints
 * @param options - Object with breakpoint values
 * @returns Appropriate value for current screen width
 */
interface BreakpointValues<T> {
  small?: T;      // < 360
  medium?: T;     // 360-414
  large?: T;      // 414-480
  xlarge?: T;     // > 480
  default: T;
}

export const getBreakpointValue = <T>(options: BreakpointValues<T>): T => {
  const { width } = getWindowDimensions();
  
  if (width < 360 && options.small !== undefined) {
    return options.small;
  }
  if (width >= 360 && width < 414 && options.medium !== undefined) {
    return options.medium;
  }
  if (width >= 414 && width < 480 && options.large !== undefined) {
    return options.large;
  }
  if (width >= 480 && options.xlarge !== undefined) {
    return options.xlarge;
  }
  return options.default;
};

/**
 * Check if device is a tablet
 */
export const isTablet = (): boolean => {
  const { width, height } = getWindowDimensions();
  const aspectRatio = height / width;
  const minDimension = Math.min(width, height);
  
  // Tablets typically have aspect ratio < 1.6 and min dimension > 600
  return minDimension > 600 || (aspectRatio < 1.6 && minDimension > 500);
};

/**
 * Check if device is a small phone
 */
export const isSmallDevice = (): boolean => {
  const { width } = getWindowDimensions();
  return width < 360;
};

/**
 * Check if device is in landscape orientation
 */
export const isLandscape = (): boolean => {
  const { width, height } = getWindowDimensions();
  return width > height;
};

// ============================================================================
// Platform-Specific Helpers
// ============================================================================

/**
 * Get platform-specific value
 */
export const platformValue = <T>(ios: T, android: T): T => {
  return Platform.OS === 'ios' ? ios : android;
};

/**
 * Get safe padding for notches and home indicators
 */
export const getSafeAreaPadding = () => {
  const isIOS = Platform.OS === 'ios';
  const { height } = getWindowDimensions();
  
  // Approximate safe area values (use react-native-safe-area-context for precise values)
  const hasNotch = isIOS && height >= 812;
  
  return {
    top: hasNotch ? 44 : isIOS ? 20 : 0,
    bottom: hasNotch ? 34 : 0,
  };
};

// ============================================================================
// Responsive Hooks
// ============================================================================

/**
 * Hook that provides current screen dimensions and updates on change
 */
export const useScreenDimensions = () => {
  const [dimensions, setDimensions] = useState(() => getWindowDimensions());

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return dimensions;
};

/**
 * Hook that provides responsive scaling functions that update on dimension change
 */
export const useResponsive = () => {
  const dimensions = useScreenDimensions();
  
  const sw = useCallback((size: number) => {
    const scale = dimensions.width / BASE_WIDTH;
    return Math.round(PixelRatio.roundToNearestPixel(size * scale));
  }, [dimensions.width]);

  const sh = useCallback((size: number) => {
    const scale = dimensions.height / BASE_HEIGHT;
    return Math.round(PixelRatio.roundToNearestPixel(size * scale));
  }, [dimensions.height]);

  const sf = useCallback((size: number) => {
    const scale = dimensions.width / BASE_WIDTH;
    const moderatedScale = (scale + 1) / 2;
    const newSize = size * moderatedScale;
    const minSize = size * 0.8;
    const maxSize = size * 1.3;
    return Math.round(
      PixelRatio.roundToNearestPixel(Math.max(minSize, Math.min(maxSize, newSize)))
    );
  }, [dimensions.width]);

  const s = useCallback((size: number) => {
    const scaleX = dimensions.width / BASE_WIDTH;
    const scaleY = dimensions.height / BASE_HEIGHT;
    const moderatedScale = (scaleX + scaleY) / 2;
    return Math.round(PixelRatio.roundToNearestPixel(size * moderatedScale));
  }, [dimensions.width, dimensions.height]);

  return {
    dimensions,
    width: dimensions.width,
    height: dimensions.height,
    sw,  // scale width
    sh,  // scale height
    sf,  // scale font
    s,   // scale (moderate)
    isTablet: isTablet(),
    isSmallDevice: isSmallDevice(),
    isLandscape: dimensions.width > dimensions.height,
  };
};

/**
 * Hook for responsive styles with dimension dependency
 */
export const useResponsiveStyles = <T>(
  styleFactory: (params: {
    width: number;
    height: number;
    sw: (size: number) => number;
    sh: (size: number) => number;
    sf: (size: number) => number;
    s: (size: number) => number;
    isTablet: boolean;
    isSmallDevice: boolean;
    isLandscape: boolean;
  }) => T
): T => {
  const responsive = useResponsive();
  return styleFactory(responsive);
};

// ============================================================================
// Responsive Spacing and Sizing Constants
// ============================================================================

/**
 * Get responsive spacing values
 */
export const getResponsiveSpacing = () => ({
  xs: scaleWidth(4),
  sm: scaleWidth(8),
  md: scaleWidth(12),
  base: scaleWidth(16),
  lg: scaleWidth(20),
  xl: scaleWidth(24),
  '2xl': scaleWidth(32),
  '3xl': scaleWidth(40),
  '4xl': scaleWidth(48),
});

/**
 * Get responsive font sizes
 */
export const getResponsiveFontSizes = () => ({
  xs: scaleFontSize(10),
  sm: scaleFontSize(12),
  md: scaleFontSize(14),
  base: scaleFontSize(16),
  lg: scaleFontSize(18),
  xl: scaleFontSize(20),
  '2xl': scaleFontSize(24),
  '3xl': scaleFontSize(30),
  '4xl': scaleFontSize(36),
});

/**
 * Get responsive border radius values
 */
export const getResponsiveBorderRadius = () => ({
  sm: scale(4),
  md: scale(8),
  lg: scale(12),
  xl: scale(16),
  '2xl': scale(24),
  full: 9999,
});

// ============================================================================
// Exports
// ============================================================================

export default {
  scaleWidth,
  scaleHeight,
  scaleFontSize,
  scale,
  scaleLimited,
  getBreakpointValue,
  isTablet,
  isSmallDevice,
  isLandscape,
  platformValue,
  getSafeAreaPadding,
  useScreenDimensions,
  useResponsive,
  useResponsiveStyles,
  getResponsiveSpacing,
  getResponsiveFontSizes,
  getResponsiveBorderRadius,
};

