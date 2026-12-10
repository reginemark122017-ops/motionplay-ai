# MotionPlay AI v1.1
Single-player camera-controlled Balloon Pop. No cloud inference or paid API. Source release; device/build validation still required.

## Windows (recommended for Android)
1. Install Node.js 22 LTS, Android Studio (with bundled JDK 21), Android SDK Platform 35 and platform-tools. Enable USB debugging on your phone.
2. Extract this ZIP to a short path such as C:\dev\motionplay-ai. Open PowerShell there.
3. Run `npm install`, then `npm run assets`. The latter downloads the official Lite pose model once and copies the matching WASM files from npm. Internet is needed for setup only. Keep public/models and public/wasm for offline builds.
4. Run `npm start`. Open http://localhost:4200 in Chrome or Edge. Allow camera access. Ordinary HTTP LAN addresses are not secure camera contexts; use localhost or HTTPS.
5. Stop the server with Ctrl+C. Run `npm run build`, then `npx cap add android` (once), then `npx cap sync android`.
6. In android/app/src/main/AndroidManifest.xml, add `<uses-permission android:name="android.permission.CAMERA" />` directly inside manifest (outside application). In the MainActivity activity element add `android:screenOrientation="landscape"`. Capacitor's WebView handles web camera permission requests; allow Android camera permission when prompted.
7. Run `npx cap open android`. Let Gradle sync, select your phone and click Run. For a debug APK use Android Studio Build > Generate App Bundles or APKs > Generate APKs, or from the android directory run `./gradlew.bat assembleDebug` in PowerShell. APK: android/app/build/outputs/apk/debug/app-debug.apk.
8. After edits run `npm run android` to rebuild and sync. Do not run cap add again.

## WSL2 Ubuntu
Install Node 22 using nvm (https://github.com/nvm-sh/nvm), then `nvm install 22`. Extract into ~/projects/motionplay-ai. Run npm install, npm run assets, npm start -- --host 0.0.0.0. Open localhost:4200 in Windows Chrome. For Android builds use the Windows workflow above with a separate Windows project copy; do not share node_modules across operating systems. Alternatively configure a Linux JDK 21 and Android SDK and use ./gradlew assembleDebug, then copy APK to Windows for installation.

## Play
Use Android's built-in Cast / Wireless Projection before launching the app, or compatible USB-C HDMI hardware. TV mirroring is provided by Android, not a custom Cast receiver. Place phone securely near TV facing player. Press Camera, grant permission, then Calibrate. Face camera with shoulders, hips and wrists visible, hold arms out until Ready. Press Play. Move wrists over balloons; 30 seconds of active tracked play. Loss of tracking pauses game. Flip selects other camera; Stop releases camera. Recalibrate after moving phone or changing player. Clear the play area; supervise children. Camera frames stay in memory; no recording, audio capture or uploads.

## Acceptance checks (not yet executed on device)
- Camera starts and stops; permission denial displays error.
- Calibrate with one player, both wrist cursors move in mirrored direction.
- Balloon overlap increases score once; timer stops at zero; Play restarts.
- Leave frame: game pauses; return: resumes.
- Airplane mode after APK install: camera/model/game load without network.
- Landscape and TV mirror work; check latency and heat over 10 minutes.

## Troubleshooting
If model download fails, download the URL in scripts/assets.mjs manually to public/models/pose_landmarker_lite.task and rerun npm run assets. If camera fails check Android app permissions and WebView updates. Use good lighting and avoid occlusion. CPU inference is capped at roughly 20 attempts/sec and may be slower on older phones. No multiplayer or dedicated TV receiver in v1.1. Dependency install/build and physical-device testing have not been verified in the authoring environment.

## v1.1 AR upgrade
The mirrored camera fills the 16:9 game arena using object-fit: cover. The transparent Phaser canvas shares that arena. Wrist coordinates use the same center-crop transform; calibration validates visibility rather than stretching coordinates. Both cameras are mirrored intentionally. Single player, wrist-based tracking (not finger tracking). Black bars may appear on non-16:9 displays. Test camera alignment at all edges, flip camera, tracking loss, replay and airplane mode. Debug keys may differ between CI builds: uninstall the previous APK if Android rejects the update. No device or full build testing was performed for this release.
