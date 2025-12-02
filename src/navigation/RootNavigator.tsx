/**
 * Root Navigator
 * 
 * Main navigation structure for the Emergency app.
 * Allows users to choose between Mobile A (Tracker) and Mobile B (Viewer) roles.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  RootStackParamList,
  MobileAStackParamList,
  MobileBStackParamList,
} from '../types';
import { AHomeScreen, ATrackingScreen } from '../screens/MobileA';
import { BHomeScreen, BMapScreen } from '../screens/MobileB';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, APP_INFO, SHADOWS } from '../utils/constants';

// ============================================================================
// Stack Navigators
// ============================================================================

const RootStack = createNativeStackNavigator<RootStackParamList>();
const MobileAStack = createNativeStackNavigator<MobileAStackParamList>();
const MobileBStack = createNativeStackNavigator<MobileBStackParamList>();

// ============================================================================
// Mobile A Navigator
// ============================================================================

const MobileANavigator: React.FC = () => {
  return (
    <MobileAStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <MobileAStack.Screen
        name="AHome"
        component={AHomeScreen}
        options={{
          title: 'Tracker Home',
          headerShown: true,
        }}
      />
      <MobileAStack.Screen
        name="ATracking"
        component={ATrackingScreen}
        options={{
          title: 'Live Tracking',
          headerBackTitle: 'Back',
        }}
      />
    </MobileAStack.Navigator>
  );
};

// ============================================================================
// Mobile B Navigator
// ============================================================================

const MobileBNavigator: React.FC = () => {
  return (
    <MobileBStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <MobileBStack.Screen
        name="BHome"
        component={BHomeScreen}
        options={{
          title: 'Viewer Home',
          headerShown: true,
        }}
      />
      <MobileBStack.Screen
        name="BMap"
        component={BMapScreen}
        options={{
          title: 'Live Map',
          headerBackTitle: 'Back',
          headerTransparent: true,
          headerTintColor: COLORS.textPrimary,
        }}
      />
    </MobileBStack.Navigator>
  );
};

// ============================================================================
// Role Selection Screen
// ============================================================================

interface RoleSelectionScreenProps {
  navigation: any;
}

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Background Gradient Effect */}
      <View style={styles.backgroundGradient}>
        <View style={styles.gradientCircle1} />
        <View style={styles.gradientCircle2} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>🆘</Text>
          </View>
          <Text style={styles.title}>{APP_INFO.name}</Text>
          <Text style={styles.subtitle}>Location Sync System</Text>
          <Text style={styles.version}>v{APP_INFO.version}</Text>
        </View>

        {/* Role Selection Cards */}
        <View style={styles.cardsContainer}>
          {/* Mobile A Card */}
          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => navigation.navigate('MobileAStack')}
            activeOpacity={0.9}
          >
            <View style={styles.roleIconContainer}>
              <Text style={styles.roleIcon}>📍</Text>
            </View>
            <View style={styles.roleContent}>
              <Text style={styles.roleLabel}>MOBILE A</Text>
              <Text style={styles.roleTitle}>Tracker</Text>
              <Text style={styles.roleDescription}>
                Track and share your real-time location with others
              </Text>
            </View>
            <View style={styles.roleArrow}>
              <Text style={styles.arrowIcon}>→</Text>
            </View>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Mobile B Card */}
          <TouchableOpacity
            style={[styles.roleCard, styles.roleCardB]}
            onPress={() => navigation.navigate('MobileBStack')}
            activeOpacity={0.9}
          >
            <View style={[styles.roleIconContainer, styles.roleIconContainerB]}>
              <Text style={styles.roleIcon}>🗺️</Text>
            </View>
            <View style={styles.roleContent}>
              <Text style={styles.roleLabel}>MOBILE B</Text>
              <Text style={styles.roleTitle}>Viewer</Text>
              <Text style={styles.roleDescription}>
                View and monitor live location on an interactive map
              </Text>
            </View>
            <View style={styles.roleArrow}>
              <Text style={styles.arrowIcon}>→</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Select your role to continue
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

// ============================================================================
// Root Navigator Component
// ============================================================================

const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: COLORS.primary,
          },
          animation: 'slide_from_right',
        }}
      >
        <RootStack.Screen
          name="RoleSelection"
          component={RoleSelectionScreen}
        />
        <RootStack.Screen
          name="MobileAStack"
          component={MobileANavigator}
        />
        <RootStack.Screen
          name="MobileBStack"
          component={MobileBNavigator}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

// ============================================================================
// Styles
// ============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  gradientCircle1: {
    position: 'absolute',
    top: -SCREEN_WIDTH * 0.5,
    right: -SCREEN_WIDTH * 0.3,
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    borderRadius: SCREEN_WIDTH / 2,
    backgroundColor: COLORS.primaryLight,
    opacity: 0.3,
  },
  gradientCircle2: {
    position: 'absolute',
    bottom: -SCREEN_WIDTH * 0.3,
    left: -SCREEN_WIDTH * 0.3,
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 0.8,
    borderRadius: SCREEN_WIDTH * 0.4,
    backgroundColor: COLORS.accent,
    opacity: 0.1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: SPACING['3xl'],
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 2,
    borderColor: 'rgba(0, 217, 255, 0.3)',
  },
  logoIcon: {
    fontSize: 48,
  },
  title: {
    fontSize: FONT_SIZES['4xl'],
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -1,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textTertiary,
    letterSpacing: 1,
  },
  version: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
    opacity: 0.6,
  },

  // Cards
  cardsContainer: {
    gap: SPACING.base,
  },
  roleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS['2xl'],
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  roleCardB: {
    // Additional styles for Mobile B card if needed
  },
  roleIconContainer: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: `${COLORS.accent}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.base,
  },
  roleIconContainerB: {
    backgroundColor: `${COLORS.secondary}15`,
  },
  roleIcon: {
    fontSize: 28,
  },
  roleContent: {
    flex: 1,
  },
  roleLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
  },
  roleTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  roleDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: FONT_SIZES.sm * 1.4,
  },
  roleArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowIcon: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginHorizontal: SPACING.base,
    fontWeight: '600',
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: SPACING['3xl'],
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    opacity: 0.6,
  },
});

export default RootNavigator;

