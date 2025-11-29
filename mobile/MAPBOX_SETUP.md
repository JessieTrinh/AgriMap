# Mapbox Configuration

## Android Setup

The app is configured to use Mapbox Maps SDK for Android. The access token is already configured in the following locations:

### 1. App Configuration (`app.json`)
```json
"plugins": [
  [
    "@rnmapbox/maps",
    {
      "RNMapboxMapsDownloadToken": "pk.eyJ1Ijoiam9obm55a2hhbmciLCJhIjoiY21paWh2bTR0MDZobTNkcHlmMzI4NjU1ZyJ9.UsYWGwipT_3A2-rDGhOx5w"
    }
  ]
]
```

### 2. Runtime Configuration (`MapScreen.tsx`)
```typescript
Mapbox.setAccessToken('pk.eyJ1Ijoiam9obm55a2hhbmciLCJhIjoiY21paWh2bTR0MDZobTNkcHlmMzI4NjU1ZyJ9.UsYWGwipT_3A2-rDGhOx5w');
```

### 3. Environment Variables (`.env`)
```
MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoiam9obm55a2hhbmciLCJhIjoiY21paWh2bTR0MDZobTNkcHlmMzI4NjU1ZyJ9.UsYWGwipT_3A2-rDGhOx5w
```

## Building for Android

Since you're using Expo with native modules (@rnmapbox/maps), you need to create a development build:

### Option 1: EAS Build (Recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure the project
eas build:configure

# Build for Android
eas build --platform android --profile development

# Build for local development
eas build --platform android --profile development --local
```

### Option 2: Expo Prebuild (Local)

```bash
# Generate native Android project
npx expo prebuild --platform android

# Run on Android
npx expo run:android
```

## Location Permissions

The app requests location permissions which are configured in `app.json`:

```json
"android": {
  "permissions": [
    "ACCESS_FINE_LOCATION",
    "ACCESS_COARSE_LOCATION"
  ]
}
```

## Map Features

Current implementation includes:
- ✅ Satellite map view
- ✅ User location display
- ✅ Camera controls
- ✅ Draw field button (UI ready)

To implement field drawing:
1. Use `@rnmapbox/maps` ShapeSource and FillLayer for polygons
2. Capture touch events to create polygon coordinates
3. Save polygon geometry to backend API

## Troubleshooting

### "Mapbox not found" error
- Make sure you've run `npx expo prebuild` or created a development build
- Mapbox requires native modules and doesn't work with Expo Go

### Map not displaying
- Check that access token is valid
- Verify internet connection
- Check Android/iOS permissions

## Resources

- [Mapbox Maps SDK for React Native](https://github.com/rnmapbox/maps)
- [Expo Development Builds](https://docs.expo.dev/develop/development-builds/introduction/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
