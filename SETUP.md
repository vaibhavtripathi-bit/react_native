# RestaurantApp — Setup & Run Guide

## Prerequisites Checklist

Before running this project, ensure the following are installed:

| Tool | Required Version | Check Command | Install |
|------|-----------------|---------------|---------|
| Node.js | ≥ 18.x LTS | `node --version` | [nodejs.org](https://nodejs.org) or `brew install node` |
| npm | ≥ 9.x | `npm --version` | Comes with Node.js |
| Watchman | Latest | `watchman --version` | `brew install watchman` |
| Ruby | ≥ 2.7 (macOS) | `ruby --version` | `brew install ruby` |
| CocoaPods | ≥ 1.14 (iOS) | `pod --version` | `sudo gem install cocoapods` |
| Xcode | ≥ 15 (iOS) | Open App Store | App Store |
| Android Studio | Latest (Android) | — | [developer.android.com](https://developer.android.com/studio) |
| Java JDK | 17 (Android) | `java --version` | `brew install openjdk@17` |

---

## Step 1 — Install Node.js

Since Node.js is not currently installed on your system, choose one:

### Option A: Homebrew (Recommended)
```bash
# Install Homebrew first if not present
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Then install Node.js
brew install node

# Verify
node --version   # Should show v18.x or v20.x
npm --version    # Should show 9.x or 10.x
```

### Option B: nvm (Node Version Manager — best for managing multiple versions)
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.zshrc
nvm install --lts
nvm use --lts
node --version
```

### Option C: Direct Download
Download from [nodejs.org/en/download](https://nodejs.org/en/download) — choose the macOS installer.

---

## Step 2 — Install Project Dependencies

```bash
cd /Users/vaibhav/Development/personal/projects/reactnative/restaurant

# Install all npm packages
npm install

# Verify installation
ls node_modules | head -10
```

---

## Step 3 — iOS Setup (macOS only)

```bash
# Install CocoaPods if not installed
sudo gem install cocoapods

# Install iOS native dependencies
cd ios
pod install
cd ..
```

> **Note:** The `ios/` folder will be created when you run `npx react-native init` or manually create it.
> Since this project was created without `npx react-native init`, you need to generate the native folders.
> See **Step 3b** below.

### Step 3b — Generate Native Folders (REQUIRED)

Because this project was created manually (without `npx react-native init`), the `android/` and `ios/` native folders are missing. You have two options:

**Option A: Use the existing source files with a fresh init**
```bash
# Create a temp RN project to get native folders
cd /tmp
npx react-native@0.76.5 init RestaurantAppNative --template react-native-template-typescript

# Copy native folders to your project
cp -r /tmp/RestaurantAppNative/android /Users/vaibhav/Development/personal/projects/reactnative/restaurant/
cp -r /tmp/RestaurantAppNative/ios /Users/vaibhav/Development/personal/projects/reactnative/restaurant/

# Update the app name in native files (replace "RestaurantAppNative" with "RestaurantApp")
# In ios/RestaurantAppNative.xcodeproj → rename to RestaurantApp
# In android/app/src/main/res/values/strings.xml → change app_name

# Then install pods
cd /Users/vaibhav/Development/personal/projects/reactnative/restaurant/ios
pod install
```

**Option B: Expo (Easiest — no native folder management)**
```bash
# Convert to Expo managed workflow
npm install expo
npx expo install
# Then run with: npx expo start
```

---

## Step 4 — Environment Configuration

The app reads environment from `.env.*` files via `react-native-config`.

```bash
# For development (default)
cp .env.development .env

# For staging
cp .env.staging .env

# For production
cp .env.production .env
```

> The `.env` file is gitignored. Never commit real API keys.

---

## Step 5 — Run the App

### iOS Simulator
```bash
# Start Metro bundler
npm start

# In a new terminal, run iOS
npm run ios
# OR specify a simulator
npx react-native run-ios --simulator="iPhone 15 Pro"
```

### Android Emulator
```bash
# Start an Android emulator from Android Studio first, then:
npm start

# In a new terminal
npm run android
```

### Physical Device (iOS)
1. Open `ios/RestaurantApp.xcworkspace` in Xcode
2. Select your device in the device picker
3. Set your Apple Developer Team in Signing & Capabilities
4. Press ▶ Run

### Physical Device (Android)
```bash
# Enable USB debugging on device, then:
adb devices   # Verify device is listed
npm run android
```

---

## Step 6 — Verify the App Works

When the app launches you should see:
1. **Splash Screen** — "FoodieApp" logo on orange background (2 seconds)
2. **Restaurant List** — 6 mock restaurants with search and filter chips
3. **Restaurant Detail** — Tap any restaurant to see menu items
4. **Cart** — Add items, see cart badge on tab bar
5. **Checkout** — Fill delivery address, place order
6. **Order Confirmation** — Animated success screen
7. **Order History** — Past orders in the Orders tab

> All data is **mock data** — no real backend needed. The app works fully offline.

---

## What's Pending / Not Yet Implemented

### Native Folders (BLOCKING — app cannot run without these)
- [ ] `android/` folder — Android native project
- [ ] `ios/` folder — iOS native project
- **Fix:** Run Step 3b above

### Native Module Linking (Required after `npm install`)
These packages require native linking (auto-linked in RN 0.60+, but need pods/gradle):
- [ ] `react-native-keychain` — iOS Keychain / Android Keystore
- [ ] `react-native-gesture-handler` — gesture recognition
- [ ] `react-native-reanimated` — animations
- [ ] `react-native-screens` — native navigation screens
- [ ] `react-native-safe-area-context` — safe area insets
- [ ] `@react-native-async-storage/async-storage` — local storage
- [ ] `@react-native-community/netinfo` — network connectivity
- [ ] `react-native-config` — environment variables

All are auto-linked. Just run `pod install` (iOS) after `npm install`.

### Features Stubbed / Simplified
- [ ] **Authentication** — No login/signup flow. Auth token management is scaffolded but not wired to a real auth API.
- [ ] **Real API** — All data uses mock data sources. To use a real API, swap `RestaurantMockDataSource` with `RestaurantRemoteDataSource` in `RestaurantRepositoryImpl.ts`.
- [ ] **Push Notifications** — Order status updates via push not implemented.
- [ ] **Payment Integration** — Stripe/Apple Pay not integrated. Checkout goes straight to confirmation.
- [ ] **Image Caching** — Using basic `<Image>` component. Replace with `react-native-fast-image` for production.
- [ ] **Localization** — i18n structure is planned but translation files not created. All strings are hardcoded in English.
- [ ] **Dark Mode** — Theme tokens are defined but no dark mode variant implemented.
- [ ] **Biometric Auth** — Scaffolded in storage layer but not wired to UI.
- [ ] **Analytics** — `NoOpAnalyticsService` logs to console. Wire up Firebase Analytics or Mixpanel.
- [ ] **Crash Reporting** — `NoOpCrashReportingService` logs to console. Wire up Sentry or Crashlytics.
- [ ] **Live Order Tracking** — Feature flag exists but screen not implemented.
- [ ] **Unit Tests** — Test infrastructure configured but test files not written.
- [ ] **CI/CD** — No GitHub Actions / Fastlane scripts.
- [ ] **App Icons & Splash** — Default RN icons. Replace with branded assets.

### Production Checklist
- [ ] Replace mock data sources with real API data sources
- [ ] Configure real `API_BASE_URL` in `.env.production`
- [ ] Set up SSL certificate pinning in `AxiosHttpClient`
- [ ] Enable code obfuscation in Android `build.gradle`
- [ ] Configure ProGuard rules
- [ ] Set up Sentry DSN for crash reporting
- [ ] Configure Firebase for analytics and push notifications
- [ ] Set up code signing certificates
- [ ] Add app icons (1024×1024 for iOS, adaptive icon for Android)
- [ ] Configure deep linking scheme in native files

---

## Project Structure Quick Reference

```
restaurant/
├── src/
│   ├── core/                    # Shared infrastructure
│   │   ├── config/              # Environment & feature flags
│   │   ├── di/                  # Dependency injection
│   │   ├── error/               # Failures, exceptions, Result<T>
│   │   ├── network/             # HTTP client, interceptors
│   │   ├── navigation/          # Navigator, routes, service
│   │   ├── storage/             # AsyncStorage, Keychain
│   │   ├── logging/             # Logger interface + console impl
│   │   ├── analytics/           # Analytics + crash reporting
│   │   ├── theme/               # Colors, spacing, typography
│   │   ├── utils/               # Format, validation, cache utils
│   │   └── widgets/             # Shared UI components
│   │
│   ├── features/
│   │   ├── splash/              # Splash screen
│   │   ├── restaurant_list/     # Browse & search restaurants
│   │   ├── restaurant_detail/   # Restaurant info + menu
│   │   ├── cart/                # Cart management
│   │   └── order/               # Checkout, confirmation, history
│   │
│   └── App.tsx                  # Root component
│
├── index.js                     # Entry point
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── babel.config.js              # Babel config
├── metro.config.js              # Metro bundler config
├── .env.development             # Dev environment vars
├── .env.staging                 # Staging environment vars
└── .env.production              # Production environment vars
```

---

## Useful Commands

```bash
# Start Metro bundler
npm start

# Start with cache reset (fixes most "red screen" issues)
npm run start:reset

# Type check without building
npm run type-check

# Lint
npm run lint
npm run lint:fix

# Format code
npm run format

# Run tests
npm test
npm run test:coverage

# Clean build artifacts
npm run clean
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `Metro bundler not found` | Run `npm install` first |
| `Unable to resolve module` | Run `npm start -- --reset-cache` |
| `Invariant Violation: Module not found` | Run `pod install` in `ios/` |
| Red screen on Android | Check `adb logcat` for native errors |
| `Keychain not available` | Keychain requires a physical device or simulator with passcode |
| `NetInfo not found` | Run `pod install` / check `android/settings.gradle` |
| TypeScript errors | Run `npm run type-check` to see all errors |
