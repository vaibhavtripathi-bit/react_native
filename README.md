# Restaurant App - React Native

A modern, feature-rich restaurant ordering application built with React Native and TypeScript.

## Features

- Restaurant discovery and browsing
- Menu viewing with item details and customization
- Shopping cart management
- Order placement and tracking
- User authentication
- Multi-language support (i18n)
- Offline-first architecture

## Tech Stack

### Core
- **React Native** 0.76.5
- **TypeScript** 5.0
- **React** 18.3

### Navigation
- **React Navigation** 6.x (Native Stack + Bottom Tabs)

### State Management
- **Zustand** with Immer for immutable state updates
- **MMKV** for fast key-value storage
- **AsyncStorage** for async data persistence

### Networking
- **Axios** for HTTP requests
- **React Native NetInfo** for connectivity detection

### UI/UX
- **React Native Reanimated** for smooth animations
- **React Native Gesture Handler** for gesture support
- **React Native Vector Icons** for iconography
- **React Native Fast Image** for optimized image loading
- **React Native Linear Gradient** for gradient backgrounds

### Security
- **React Native Keychain** for secure credential storage

### Utilities
- **date-fns** for date manipulation
- **Zod** for schema validation
- **i18next** for internationalization

## Project Structure

```
react_native/
├── src/
│   ├── core/           # Core utilities, hooks, services
│   ├── features/       # Feature modules
│   └── assets/         # Images, fonts, etc.
├── index.js            # App entry point
├── app.json            # App configuration
├── package.json        # Dependencies
└── tsconfig.json       # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- React Native CLI
- Xcode (for iOS)
- Android Studio (for Android)

### Installation

```bash
# Install dependencies
npm install

# iOS: Install pods
cd ios && pod install && cd ..
```

### Running the App

```bash
# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start Metro bundler |
| `npm run android` | Run on Android |
| `npm run ios` | Run on iOS |
| `npm test` | Run tests |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run type-check` | Run TypeScript check |
| `npm run format` | Format code with Prettier |

## Environment Configuration

The app supports multiple environments:
- `.env.development` - Development settings
- `.env.staging` - Staging settings
- `.env.production` - Production settings

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

Coverage thresholds: 70% for branches, functions, lines, and statements.

## Documentation

- `ARCHITECTURE_PLAN.md` - Architecture decisions and patterns
- `DOCUMENTATION.md` - Detailed technical documentation
- `SETUP.md` - Setup and configuration guide

## License

MIT License
