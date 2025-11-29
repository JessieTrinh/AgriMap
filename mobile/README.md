# AgriMap Mobile

React Native mobile application for AgriMap - Saskatchewan agricultural intelligence platform.

## Features

- 📱 **Cross-Platform**: iOS, Android, and Web support via Expo
- 🗺️ **Field Management**: Draw and manage field boundaries
- 🌾 **Crop History**: Track crop rotation and history
- 🔔 **Push Notifications**: Alerts for weather, pests, and diseases
- 📍 **Location Services**: GPS-based field location and alerts
- 🔐 **Authentication**: Secure JWT-based login/signup

## Tech Stack

- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Navigation**: React Navigation (Native Stack + Bottom Tabs)
- **State Management**: React Context API
- **Storage**: AsyncStorage
- **HTTP Client**: Axios
- **Maps**: React Native Maps
- **Notifications**: Expo Notifications
- **Location**: Expo Location

## Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- For iOS development: macOS with Xcode
- For Android development: Android Studio with Android SDK

## Installation

```bash
cd mobile
npm install
```

## Running the App

### Development Mode

```bash
# Start Expo development server
npm start

# Run on Android emulator/device
npm run android

# Run on iOS simulator (macOS only)
npm run ios

# Run in web browser
npm run web
```

### Using Expo Go App

1. Install Expo Go on your iOS/Android device
2. Run `npm start`
3. Scan the QR code with Expo Go (Android) or Camera app (iOS)

## Configuration

### Environment Variables

Create `.env` file with:

```
API_URL=http://10.0.2.2:8000  # Android emulator
MAPBOX_ACCESS_TOKEN=your_mapbox_token
```

For iOS simulator, use `http://localhost:8000`

### Backend Connection

- **Android Emulator**: `http://10.0.2.2:8000`
- **iOS Simulator**: `http://localhost:8000`
- **Physical Device**: Use your computer's local IP (e.g., `http://192.168.1.100:8000`)

## Project Structure

```
mobile/
├── App.tsx                 # Main app entry point
├── contexts/
│   └── AuthContext.tsx     # Authentication context
├── screens/
│   ├── LoginScreen.tsx     # Login screen
│   ├── RegisterScreen.tsx  # Registration screen
│   ├── MapScreen.tsx       # Map with field drawing
│   ├── FieldsScreen.tsx    # Fields list
│   └── ProfileScreen.tsx   # User profile
├── services/
│   ├── auth.ts            # Authentication service
│   ├── fields.ts          # Field management API
│   └── notifications.ts   # Push notification service
└── app.json               # Expo configuration
```

## Features Implementation Status

✅ **Completed**:
- Authentication (Login/Register)
- Auth Context with JWT tokens
- Bottom Tab Navigation
- Fields List Screen
- Profile Screen
- Push Notifications Setup
- API Services (Auth, Fields, Notifications)

🔄 **In Progress**:
- Map Screen with field drawing
- Field Detail Screen
- Crop History Input

⏳ **Planned**:
- Offline support with AsyncStorage caching
- Real-time field alerts
- Weather data integration
- Disease/pest risk notifications

## API Endpoints

The mobile app connects to the Django backend:

- `POST /api/users/login/` - User login
- `POST /api/users/register/` - User registration
- `POST /api/users/token/refresh/` - Refresh access token
- `GET /api/fields/` - Get user fields
- `POST /api/fields/` - Create new field
- `GET /api/fields/{id}/` - Get field details
- `DELETE /api/fields/{id}/` - Delete field
- `POST /api/fields/{id}/add-crop/` - Add crop history
- `DELETE /api/fields/crop-history/{id}/` - Delete crop entry

## Building for Production

### Android APK

```bash
expo build:android
```

### iOS IPA

```bash
expo build:ios
```

### App Store/Play Store Deployment

Follow Expo's EAS Build guide: https://docs.expo.dev/build/introduction/

## Troubleshooting

### Network Connection Issues

If you can't connect to the backend:

1. Check backend is running: `docker-compose up`
2. Verify API_URL matches your setup
3. For physical devices, use local network IP instead of localhost

### Push Notifications Not Working

- Physical device required (doesn't work on simulators)
- Check notification permissions in device settings
- Verify Expo project ID in app.json

## License

See main project LICENSE
