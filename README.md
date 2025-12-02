# 🆘 Emergency - Real-Time Location Sync System

A complete React Native Expo project for real-time location tracking and viewing between two mobile devices.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-green)
![Expo](https://img.shields.io/badge/Expo-SDK%2050-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

---

## 📱 Overview

Emergency is a mobile application system that enables real-time location sharing between two roles:

- **Mobile A (Tracker)**: Tracks and sends GPS location updates in real-time
- **Mobile B (Viewer)**: Receives and displays location on an interactive map

Both apps coexist within the same project, allowing users to choose their role at startup.

---

## 🖼️ Screenshots

> *Screenshots coming soon*

| Role Selection | Tracker Home | Live Tracking |
|:--------------:|:------------:|:-------------:|
| [Screenshot]   | [Screenshot] | [Screenshot]  |

| Viewer Home | Live Map | Path Tracking |
|:-----------:|:--------:|:-------------:|
| [Screenshot]| [Screenshot] | [Screenshot] |

---

## ✨ Features

### Mobile A (Tracker)
- 📍 Real-time GPS tracking every 1-2 seconds
- 🔒 Foreground and background location support
- 📡 Live location sync via WebSocket
- 📊 Location history tracking
- ⚡ High-accuracy GPS readings

### Mobile B (Viewer)
- 🗺️ Interactive Google Maps integration
- ✨ Smooth marker animations with interpolation
- 📈 Polyline path visualization
- ⚡ Live speed and distance metrics
- 🎯 Auto-center and follow mode

### General
- 🎨 Clean, modern UI design
- 📱 Cross-platform (iOS & Android)
- 🔧 TypeScript throughout
- 🧩 Reusable component library
- 🔌 Socket.IO real-time communication

---

## 🏗️ Project Structure

```
/Emergency
├── App.tsx                    # Main entry point
├── app.json                   # Expo configuration
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript configuration
├── babel.config.js            # Babel configuration
├── README.md                  # This file
│
└── /src
    ├── /components            # Reusable UI components
    │   ├── Button.tsx         # Custom button with variants
    │   ├── Card.tsx           # Card container & variants
    │   ├── MapMarker.tsx      # Map marker components
    │   └── index.ts
    │
    ├── /screens
    │   ├── /MobileA           # Tracker app screens
    │   │   ├── AHomeScreen.tsx
    │   │   ├── ATrackingScreen.tsx
    │   │   └── index.ts
    │   │
    │   └── /MobileB           # Viewer app screens
    │       ├── BHomeScreen.tsx
    │       ├── BMapScreen.tsx
    │       └── index.ts
    │
    ├── /hooks                 # Custom React hooks
    │   ├── useLocationSender.ts    # Mobile A hook
    │   ├── useLocationReceiver.ts  # Mobile B hook
    │   └── index.ts
    │
    ├── /services              # Service layer
    │   ├── api.ts             # Axios HTTP client
    │   ├── socket.ts          # Socket.IO client
    │   ├── location.ts        # Expo Location wrapper
    │   └── index.ts
    │
    ├── /utils                 # Utility modules
    │   ├── constants.ts       # App-wide constants
    │   ├── helpers.ts         # Helper functions
    │   └── index.ts
    │
    ├── /navigation            # Navigation configuration
    │   ├── RootNavigator.tsx  # Main navigator
    │   └── index.tsx
    │
    └── /types                 # TypeScript definitions
        └── index.ts
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator
- Expo Go app on physical device (optional)

### Installation

1. **Clone the repository**
   ```bash
   cd Emergency
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Google Maps API Key**
   
   Edit `app.json` and replace the placeholder API keys:
   ```json
   {
     "ios": {
       "config": {
         "googleMapsApiKey": "YOUR_IOS_API_KEY"
       }
     },
     "android": {
       "config": {
         "googleMaps": {
           "apiKey": "YOUR_ANDROID_API_KEY"
         }
       }
     }
   }
   ```

4. **Configure Backend URLs** (Optional)
   
   Edit `src/utils/constants.ts`:
   ```typescript
   export const API_BASE_URL = 'http://your-backend-url/api';
   export const SOCKET_URL = 'http://your-socket-server-url';
   ```

5. **Start the development server**
   ```bash
   npx expo start
   ```

6. **Run on device/simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go for physical device

---

## 📦 Dependencies

### Core
| Package | Version | Description |
|---------|---------|-------------|
| expo | ~50.0.0 | Expo SDK |
| react | 18.2.0 | React library |
| react-native | 0.73.2 | React Native |
| typescript | ^5.3.0 | TypeScript |

### Navigation
| Package | Version | Description |
|---------|---------|-------------|
| @react-navigation/native | ^6.1.9 | Navigation core |
| @react-navigation/native-stack | ^6.9.17 | Stack navigator |
| @react-navigation/bottom-tabs | ^6.5.11 | Tab navigator |

### Location & Maps
| Package | Version | Description |
|---------|---------|-------------|
| expo-location | ~16.5.0 | Location services |
| expo-task-manager | ~11.6.0 | Background tasks |
| react-native-maps | 1.10.0 | Google Maps |

### Communication
| Package | Version | Description |
|---------|---------|-------------|
| axios | ^1.6.2 | HTTP client |
| socket.io-client | ^4.7.2 | WebSocket client |

### UI/UX
| Package | Version | Description |
|---------|---------|-------------|
| react-native-paper | ^5.12.0 | Material Design |
| react-native-reanimated | ~3.6.1 | Animations |
| react-native-gesture-handler | ~2.14.0 | Gestures |

---

## 🔧 Configuration

### Location Permissions

The app requires the following permissions:

**iOS** (`app.json`):
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription`
- `NSLocationAlwaysUsageDescription`

**Android** (`app.json`):
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `FOREGROUND_SERVICE`

### Environment Variables

Create a `.env` file for environment-specific configuration:

```env
API_BASE_URL=http://localhost:3000/api
SOCKET_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your_api_key_here
```

---

## 🔌 Backend Integration

### Socket Events

**Mobile A (Sender)**:
```typescript
// Emit location update
socket.emit('location:update', {
  location: { latitude, longitude, timestamp },
  deviceId: 'device_id',
  sessionId: 'session_id'
});

// Session management
socket.emit('session:start', { deviceId, sessionId });
socket.emit('session:end', { sessionId });
```

**Mobile B (Receiver)**:
```typescript
// Listen for location updates
socket.on('location:push', (data) => {
  // { location, senderId, timestamp }
});

// Subscribe to tracker
socket.emit('location:subscribe', { trackerId });
socket.emit('location:unsubscribe', { trackerId });
```

### API Endpoints (Expected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User authentication |
| POST | `/auth/logout` | User logout |
| POST | `/location/update` | Update location (fallback) |
| GET | `/location/:deviceId` | Get latest location |
| GET | `/location/:deviceId/history` | Get location history |
| POST | `/session/start` | Start tracking session |
| POST | `/session/end` | End tracking session |

---

## 🎨 Customization

### Theme Colors

Edit `src/utils/constants.ts`:

```typescript
export const COLORS = {
  primary: '#0A1929',      // Deep Ocean Blue
  accent: '#00D9FF',       // Electric Cyan
  secondary: '#FF6B6B',    // Coral Orange
  success: '#10B981',      // Emerald Green
  // ... more colors
};
```

### Tracking Settings

```typescript
export const LOCATION_UPDATE_INTERVAL = 1500;  // ms
export const LOCATION_ACCURACY_THRESHOLD = 20; // meters
export const LOCATION_DISTANCE_FILTER = 5;     // meters
```

---

## 🔮 Future Enhancements

- [ ] **User Authentication**: Login/registration system
- [ ] **Session Management**: Create and join tracking sessions
- [ ] **Multiple Trackers**: Support viewing multiple trackers simultaneously
- [ ] **Geofencing**: Alert when tracker enters/exits defined areas
- [ ] **History Playback**: Replay past tracking sessions
- [ ] **Push Notifications**: Alerts for connection status changes
- [ ] **Offline Support**: Queue updates when offline
- [ ] **Battery Optimization**: Adaptive tracking intervals
- [ ] **Route Recording**: Save and export tracked routes
- [ ] **Share Links**: Generate shareable tracking links

---

## 🐛 Troubleshooting

### Common Issues

1. **Location not updating**
   - Ensure location permissions are granted
   - Check GPS is enabled on device
   - Verify foreground service is running

2. **Map not displaying**
   - Verify Google Maps API key is configured
   - Check API key has necessary APIs enabled
   - Ensure billing is set up for Google Cloud

3. **Socket connection failing**
   - Verify backend server is running
   - Check SOCKET_URL configuration
   - Ensure firewall allows WebSocket connections

4. **Background tracking not working**
   - Background permission must be granted separately
   - iOS: Check background modes are configured
   - Android: Verify foreground service notification

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📞 Support

For support, please open an issue in the repository or contact the development team.

---

Made with ❤️ using React Native & Expo

