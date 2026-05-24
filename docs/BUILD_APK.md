# Build Android APK

The native Android project is in `apps/mobile/android/` (generated via `expo prebuild`).

## Quick commands

| Goal | Command |
|------|---------|
| **Debug APK** (install on phone, best for testing) | `npm run build:apk:debug` |
| **Release APK** (local) | `npm run build:apk:local` |
| **Cloud APK** (no Android Studio) | `npm run build:apk:cloud` |
| **Expo Go** (UI only, no SMS) | `npm run start:go` → scan QR in Expo Go app |
| **Dev client** (hot reload on installed APK) | Install debug APK once, then `npm run start:dev` |

### Expo Go vs installable APK

This app uses **native SMS** (`react-native-get-sms-android`) and **expo-dev-client**. That means:

- **Expo Go** — You can open the project for quick UI checks (dashboard, add expense, settings). **SMS import will not work** in Expo Go.
- **Debug APK** (`expense-tracker-debug.apk`) — Full app on your phone: SMS, charts, agents. Use this for real testing.
- **Dev client workflow** — Install the debug APK once, run `npm run start:dev` on your PC, open the app on the phone; JS updates without reinstalling the APK.

## Option A — Cloud build (recommended, no Android Studio)

1. Create a free [Expo](https://expo.dev) account.
2. In terminal:

```powershell
cd "c:\cursor projects\expence tracker\apps\mobile"
npm install
npx eas login
npx eas build --platform android --profile preview
```

3. When the build finishes, download the **APK** from the link Expo provides.
4. Copy the APK to your phone and install (enable “Install unknown apps” if prompted).

## Option B — Local build (Android Studio + JDK)

### Prerequisites

- [Android Studio](https://developer.android.com/studio) (includes Android SDK)
- JDK 17: `winget install Microsoft.OpenJDK.17`

### Build

```powershell
cd "c:\cursor projects\expence tracker\apps\mobile"
.\scripts\build-apk.ps1
```

Output APK (copied to project root):

- **Release:** `expense-tracker-release.apk`
- **Debug:** `.\scripts\build-apk.ps1 -Variant debug` → `expense-tracker-debug.apk`

Or manually:

```powershell
cd android
.\gradlew.bat assembleRelease
```

APK path: `android\app\build\outputs\apk\release\app-release.apk`

## After install

1. Start the backend on your PC (`uvicorn` on port 8000).
2. Open app → **Settings** → set API URL to your PC’s LAN IP, e.g. `http://192.168.1.5:8000` (not `localhost` on a physical phone).
3. Grant **SMS permission** on the Import tab.

## Production signing

Release builds currently use the debug keystore (fine for testing). For Play Store, generate a release keystore and update `android/app/build.gradle` `signingConfigs.release`.
