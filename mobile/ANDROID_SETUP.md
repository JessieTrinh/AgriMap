# Android Development Setup Guide

## Error: Android SDK Not Found

You're seeing this error because Android Studio and the Android SDK are not installed on your system.

## Option 1: Install Android Studio (Recommended for Development)

### Step 1: Download and Install Android Studio

1. Download from: https://developer.android.com/studio
2. Run the installer
3. Follow the setup wizard and install the Android SDK (default location: `C:\Users\khang\AppData\Local\Android\Sdk`)

### Step 2: Configure Environment Variables

After installation, add these environment variables:

**PowerShell (Admin):**
```powershell
# Set ANDROID_HOME
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\khang\AppData\Local\Android\Sdk', 'User')

# Add to PATH
$currentPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = "$currentPath;C:\Users\khang\AppData\Local\Android\Sdk\platform-tools;C:\Users\khang\AppData\Local\Android\Sdk\tools;C:\Users\khang\AppData\Local\Android\Sdk\tools\bin"
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')
```

**Or manually:**
1. Search for "Environment Variables" in Windows
2. Click "Environment Variables" button
3. Under "User variables", click "New"
   - Variable name: `ANDROID_HOME`
   - Variable value: `C:\Users\khang\AppData\Local\Android\Sdk`
4. Edit "Path" variable and add:
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\tools`
   - `%ANDROID_HOME%\tools\bin`

### Step 3: Install Android SDK Components

Open Android Studio and install:
- Android SDK Platform 34 (or latest)
- Android SDK Build-Tools
- Android Emulator
- Intel/AMD HAXM (for emulator acceleration)

### Step 4: Create Virtual Device (Emulator)

1. In Android Studio, go to Tools > Device Manager
2. Click "Create Device"
3. Choose a device (e.g., Pixel 5)
4. Download a system image (e.g., Android 13/API 33)
5. Finish setup

### Step 5: Restart Terminal and Run

```bash
cd C:\Users\khang\Agrimap\mobile
npx expo run:android
```

---

## Option 2: Use Expo Go (Simpler, No Native Build)

Since Mapbox requires native modules, you can temporarily remove it and use a simpler map solution:

### Use react-native-maps with Google Maps (Works with Expo Go)

1. Remove Mapbox:
```bash
npm uninstall @rnmapbox/maps
npm install react-native-maps@1.20.1
```

2. Update `app.json` to remove Mapbox plugin and keep Google Maps config

3. Update `MapScreen.tsx` to use react-native-maps instead

This will let you test the app immediately with Expo Go without Android Studio.

---

## Option 3: Use Expo's Cloud Build (EAS)

Build in the cloud without local Android setup:

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build APK for testing
eas build --platform android --profile preview

# Or build for internal distribution
eas build --platform android --profile development
```

Download the APK from Expo dashboard and install on your device.

---

## Recommended Approach for Your Case

Since you're just getting started and want to test quickly:

**For immediate testing:** Use **Option 2** (react-native-maps with Expo Go)
- Pros: Test immediately, no Android Studio needed
- Cons: Limited to Expo Go compatible libraries

**For production:** Use **Option 1** (Android Studio) or **Option 3** (EAS Build)
- Pros: Full native module support, Mapbox works
- Cons: Requires setup time

Would you like me to:
1. Set up react-native-maps for immediate testing with Expo Go?
2. Guide you through Android Studio installation?
3. Set up EAS Build for cloud building?
