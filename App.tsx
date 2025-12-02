/**
 * Emergency App - Main Entry Point
 * 
 * Mobile A → Mobile B Location Sync System
 * 
 * This app provides real-time location tracking and viewing capabilities:
 * - Mobile A (Tracker): Tracks and sends GPS location
 * - Mobile B (Viewer): Receives and displays location on a map
 * 
 * @author Emergency Team
 * @version 1.0.0
 */

import React, { useEffect } from 'react';
import { StyleSheet, LogBox, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation';
import { defineBackgroundLocationTask } from './src/services/location';

// ============================================================================
// Configuration
// ============================================================================

// Suppress specific warnings in development
if (__DEV__) {
  LogBox.ignoreLogs([
    'Non-serializable values were found in the navigation state',
    'Sending `onAnimatedValueUpdate` with no listeners registered',
  ]);
}

// ============================================================================
// Main App Component
// ============================================================================

const App: React.FC = () => {
  // ============================================================================
  // Effects
  // ============================================================================

  /**
   * Initialize background location task on app startup
   * This is required for background location tracking to work
   */
  useEffect(() => {
    // Define the background location task
    defineBackgroundLocationTask();
    
    console.log('[App] Emergency app initialized');
    console.log('[App] Platform:', Platform.OS, Platform.Version);
  }, []);

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;

