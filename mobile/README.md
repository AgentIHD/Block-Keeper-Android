# Android preview

Block Keeper for Android 1.0 is based on Block Keeper 2.2.0 for desktop. The Android port has been tested on Android 16. Desktop build instructions are in the [original Block Keeper README](https://github.com/DallasMcNeil/Block-Keeper#development).

## Build

1. Install Node.js 22 or newer, JDK 21, Android SDK Platform 36 and Android SDK Build-Tools 35.0.0.
2. Set `ANDROID_HOME` to the SDK directory, or configure the SDK location in Android Studio.
3. Run `npm ci` and `npm run android:sync` inside `mobile/`.
4. Run `.\android\gradlew.bat -p android assembleDebug` on Windows. On macOS or Linux use `sh android/gradlew -p android assembleDebug`.
5. Find the APK at `mobile/android/app/build/outputs/apk/debug/app-debug.apk`.

## Try it

Hold the timer surface until the digits turn green. Release to start and touch again to stop. Use Solves to switch events and sessions. Settings → Data imports and exports native Block Keeper JSON, imports standard timed csTimer sessions, and exports the existing Block Keeper CSV format through the Android file picker. Session data stays in the app and a completed solve is queued for storage immediately.

The preview uses Chromium pointer-event timestamps and has no physical-device timing calibration. To record a solve, enable Video record solves under Settings → General and allow camera access. Wait for Camera ready, then use the timer normally. Open the camera button to play the latest completed clip or use Save video to export it. The clip contains video only and is temporary until saved. Stackmat controls remain unavailable in the Android build. The feature checklist also tracks device-specific behavior and parity verification.
