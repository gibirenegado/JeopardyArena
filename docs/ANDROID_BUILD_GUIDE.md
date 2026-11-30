# Jeopardy Arena — Android Build Guide

Jeopardy Arena supports Android through two approaches:

## Approach A: Progressive Web App (PWA)
1. Open Jeopardy Arena in Chrome on Android.
2. Tap the browser menu and select **Add to Home Screen** or **Install App**.
3. The app runs in standalone fullscreen mode like a native app.

## Approach B: Standalone Android App (Capacitor)
1. Install Capacitor in the project:
   ```bash
   npm install @capacitor/core @capacitor/cli
   npx cap init
   ```
2. Add Android platform:
   ```bash
   npx cap add android
   ```
3. Build web assets:
   ```bash
   npm run build
   npx cap sync
   ```
4. Open in Android Studio:
   ```bash
   npx cap open android
   ```
5. Build and run debug APK or signed release bundle.
