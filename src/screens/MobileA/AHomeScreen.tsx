/**
 * AHomeScreen - Mobile A Home Screen
 * 
 * Landing page for the Tracker App (Mobile A).
 * Displays app description and navigation to tracking screen.
 * Fully responsive for all mobile devices (Android and iOS).
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MobileAStackParamList } from '../../types';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { COLORS, APP_INFO } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';

// ============================================================================
// Types
// ============================================================================

type AHomeScreenNavigationProp = NativeStackNavigationProp<
  MobileAStackParamList,
  'AHome'
>;

interface AHomeScreenProps {
  navigation: AHomeScreenNavigationProp;
}

// ============================================================================
// Component
// ============================================================================

const AHomeScreen: React.FC<AHomeScreenProps> = ({ navigation }) => {
  // Get responsive scaling functions
  const { sw, sf, isSmallDevice, isTablet } = useResponsive();

  /**
   * Navigate to tracking screen
   */
  const handleStartTracking = () => {
    navigation.navigate('ATracking');
  };

  // Dynamic styles based on screen size
  const dynamicStyles = {
    scrollContent: {
      paddingHorizontal: sw(isTablet ? 32 : 20),
      paddingBottom: sw(40),
    },
    header: {
      alignItems: 'center' as const,
      paddingTop: sw(isSmallDevice ? 24 : 32),
      paddingBottom: sw(isSmallDevice ? 20 : 24),
    },
    logoIcon: {
      width: sw(isSmallDevice ? 64 : isTablet ? 100 : 80),
      height: sw(isSmallDevice ? 64 : isTablet ? 100 : 80),
      borderRadius: sw(isSmallDevice ? 32 : isTablet ? 50 : 40),
      backgroundColor: COLORS.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: sw(8) },
      shadowOpacity: 0.3,
      shadowRadius: sw(16),
      elevation: 8,
    },
    logoText: {
      fontSize: sf(isSmallDevice ? 28 : isTablet ? 44 : 36),
      fontWeight: '800' as const,
      color: COLORS.accent,
    },
    title: {
      fontSize: sf(isSmallDevice ? 24 : isTablet ? 36 : 30),
      fontWeight: '800' as const,
      color: COLORS.textPrimary,
      letterSpacing: -1,
    },
    subtitle: {
      fontSize: sf(isSmallDevice ? 12 : 14),
      color: COLORS.textTertiary,
      marginTop: sw(4),
      textTransform: 'uppercase' as const,
      letterSpacing: 2,
    },
    sectionTitle: {
      fontSize: sf(isSmallDevice ? 16 : 18),
      fontWeight: '700' as const,
      color: COLORS.textPrimary,
      marginBottom: sw(16),
    },
    description: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      color: COLORS.textSecondary,
      lineHeight: sf(isSmallDevice ? 13 : 14) * 1.6,
    },
    featureItem: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      backgroundColor: COLORS.surface,
      padding: sw(isSmallDevice ? 12 : 16),
      borderRadius: sw(12),
    },
    featureIcon: {
      width: sw(isSmallDevice ? 36 : 44),
      height: sw(isSmallDevice ? 36 : 44),
      borderRadius: sw(8),
      backgroundColor: COLORS.surfaceVariant,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginRight: sw(12),
    },
    featureIconText: {
      fontSize: sf(isSmallDevice ? 16 : 20),
    },
    featureTitle: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      fontWeight: '600' as const,
      color: COLORS.textPrimary,
      marginBottom: sw(4),
    },
    featureDescription: {
      fontSize: sf(isSmallDevice ? 11 : 12),
      color: COLORS.textSecondary,
      lineHeight: sf(isSmallDevice ? 11 : 12) * 1.4,
    },
    stepItem: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    stepNumber: {
      width: sw(isSmallDevice ? 24 : 28),
      height: sw(isSmallDevice ? 24 : 28),
      borderRadius: sw(isSmallDevice ? 12 : 14),
      backgroundColor: COLORS.accent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginRight: sw(12),
    },
    stepNumberText: {
      fontSize: sf(isSmallDevice ? 11 : 12),
      fontWeight: '700' as const,
      color: COLORS.white,
    },
    stepText: {
      fontSize: sf(isSmallDevice ? 13 : 14),
      color: COLORS.textSecondary,
      flex: 1,
    },
    buttonContainer: {
      marginTop: sw(32),
      paddingHorizontal: sw(16),
    },
    footer: {
      alignItems: 'center' as const,
      marginTop: sw(32),
      paddingTop: sw(20),
      borderTopWidth: 1,
      borderTopColor: COLORS.borderLight,
    },
    footerText: {
      fontSize: sf(isSmallDevice ? 11 : 12),
      color: COLORS.textTertiary,
      fontWeight: '600' as const,
    },
    footerSubtext: {
      fontSize: sf(isSmallDevice ? 10 : 11),
      color: COLORS.textTertiary,
      marginTop: sw(4),
    },
  };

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
        {/* Header Section */}
        <View style={dynamicStyles.header}>
          <View style={{ marginBottom: sw(16) }}>
            <View style={dynamicStyles.logoIcon}>
              <Text style={dynamicStyles.logoText}>A</Text>
            </View>
          </View>
          <Text style={dynamicStyles.title}>Tracker</Text>
          <Text style={dynamicStyles.subtitle}>Mobile A</Text>
        </View>

        {/* Description Card */}
        <Card
          title="What is the Tracker App?"
          style={{ marginTop: sw(16) }}
          elevation={2}
        >
          <Text style={dynamicStyles.description}>
            The Tracker App allows you to share your real-time location with others.
            When tracking is enabled, your GPS coordinates are continuously sent to
            viewers who can monitor your position on a map.
          </Text>
        </Card>

        {/* Features Section */}
        <View style={{ marginTop: sw(24) }}>
          <Text style={dynamicStyles.sectionTitle}>Features</Text>
          
          <View style={{ gap: sw(12) }}>
            <FeatureItem
              icon="📍"
              title="Real-time GPS Tracking"
              description="High-accuracy location updates every 1-2 seconds"
              styles={dynamicStyles}
            />
            <FeatureItem
              icon="🔒"
              title="Background Support"
              description="Continue tracking even when the app is minimized"
              styles={dynamicStyles}
            />
            <FeatureItem
              icon="📡"
              title="Live Sync"
              description="Instant location sharing via secure connection"
              styles={dynamicStyles}
            />
            <FeatureItem
              icon="📊"
              title="Location History"
              description="Track your path and review your journey"
              styles={dynamicStyles}
            />
          </View>
        </View>

        {/* Instructions Card */}
        <Card
          title="How to Use"
          subtitle="Follow these simple steps"
          style={{ marginTop: sw(24) }}
          elevation={1}
        >
          <View style={{ gap: sw(12) }}>
            <StepItem number={1} text="Tap 'Start Tracking' to begin" styles={dynamicStyles} />
            <StepItem number={2} text="Allow location permissions when prompted" styles={dynamicStyles} />
            <StepItem number={3} text="Your location will be shared in real-time" styles={dynamicStyles} />
            <StepItem number={4} text="Tap 'Stop' when you're done tracking" styles={dynamicStyles} />
          </View>
        </Card>

        {/* Start Button */}
        <View style={dynamicStyles.buttonContainer}>
          <Button
            title="Start Tracking"
            onPress={handleStartTracking}
            variant="primary"
            size="large"
            icon="📍"
          />
        </View>

        {/* Footer */}
        <View style={dynamicStyles.footer}>
          <Text style={dynamicStyles.footerText}>
            {APP_INFO.name} v{APP_INFO.version}
          </Text>
          <Text style={dynamicStyles.footerSubtext}>
            Your location is only shared while tracking is active
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ============================================================================
// Sub-components
// ============================================================================

/**
 * Feature Item Component
 */
interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
  styles: any;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, description, styles }) => (
  <View style={styles.featureItem}>
    <View style={styles.featureIcon}>
      <Text style={styles.featureIconText}>{icon}</Text>
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  </View>
);

/**
 * Step Item Component
 */
interface StepItemProps {
  number: number;
  text: string;
  styles: any;
}

const StepItem: React.FC<StepItemProps> = ({ number, text, styles }) => (
  <View style={styles.stepItem}>
    <View style={styles.stepNumber}>
      <Text style={styles.stepNumberText}>{number}</Text>
    </View>
    <Text style={styles.stepText}>{text}</Text>
  </View>
);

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

export default AHomeScreen;
