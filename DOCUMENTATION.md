# RestaurantApp — Complete File Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [End-to-End User Flow](#end-to-end-user-flow)
3. [Core Infrastructure](#core-infrastructure)
4. [Features](#features)
5. [Design Decisions](#design-decisions)
6. [Data Flow Diagrams](#data-flow-diagrams)

---

## Architecture Overview

This app follows **Clean Architecture** with three distinct layers per feature:

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                     │
│  Screens → Hooks → Zustand Store → Components           │
│  (React Native UI, knows about domain entities)          │
├─────────────────────────────────────────────────────────┤
│                    DOMAIN LAYER                          │
│  Use Cases → Entities → Repository Interfaces           │
│  (Pure TypeScript, zero dependencies on RN or libs)      │
├─────────────────────────────────────────────────────────┤
│                     DATA LAYER                           │
│  Repository Impl → Data Sources → Models                │
│  (Network, Storage, Mock data — knows about APIs)        │
└─────────────────────────────────────────────────────────┘
         ↑ depends on                ↑ depends on
    Presentation → Domain       Data → Domain
    (never Data)                (never Presentation)
```

**The Dependency Rule:** Arrows only point inward. Presentation depends on Domain. Data depends on Domain. Domain depends on nothing.

---

## End-to-End User Flow

```
App Launch
    │
    ▼
index.js
    │  Registers App component
    ▼
App.tsx
    │  1. Calls initializeDependencies() — wires all DI registrations
    │  2. Renders GestureHandlerRootView + SafeAreaProvider
    │  3. Renders OfflineBanner (monitors connectivity)
    │  4. Renders AppNavigator
    ▼
AppNavigator.tsx
    │  NavigationContainer with navigationRef
    │  Stack: Splash → MainTabs → RestaurantDetail → Checkout → OrderConfirmation
    ▼
SplashScreen.tsx
    │  Animated logo, navigates to MainTabs after 2s
    ▼
MainTabs (Bottom Tab Navigator)
    ├── RestaurantListTab → RestaurantListScreen
    ├── CartTab → CartScreen
    └── OrderHistoryTab → OrderHistoryScreen

─────────────────────────────────────────────────────────
FLOW 1: Browse & Add to Cart
─────────────────────────────────────────────────────────

RestaurantListScreen
    │  useRestaurantList() hook
    │    └── createRestaurantListStore(GetRestaurantsUseCase, SearchRestaurantsUseCase)
    │          └── GetRestaurantsUseCase.execute()
    │                └── RestaurantRepositoryImpl.getRestaurants()
    │                      ├── Check connectivity (NetInfoConnectivityService)
    │                      ├── Check cache (RestaurantLocalDataSource)
    │                      └── Fetch from API/mock (RestaurantRemoteDataSource / MockDataSource)
    │  Renders FlatList of RestaurantCard components
    │
    ▼ (tap a restaurant card)
    │
RestaurantDetailScreen
    │  createRestaurantDetailStore(GetRestaurantDetailUseCase)
    │    └── GetRestaurantDetailUseCase.execute(restaurantId)
    │          └── RestaurantRepositoryImpl.getRestaurantById()
    │  Also loads menu from MenuMockDataSource
    │  Renders SectionList of MenuItemCard components
    │
    ▼ (tap "+ Add" on a menu item)
    │
useCartActions.addItem(menuItem, restaurant)
    │  └── cartStore.addItem()
    │        └── AddToCartUseCase.execute()
    │              └── CartRepositoryImpl.addItem()
    │                    └── AsyncStorageService.set(cart)
    │  Tab bar badge updates via useCartItemCount()

─────────────────────────────────────────────────────────
FLOW 2: Checkout & Place Order
─────────────────────────────────────────────────────────

CartScreen
    │  getCartStore() → loads cart from AsyncStorage
    │  Shows CartItemRow list with quantity controls
    │
    ▼ (tap "Checkout")
    │
CheckoutScreen
    │  Form: street, city, state, zip, instructions
    │  validateRequired() checks on each field
    │
    ▼ (tap "Place Order")
    │
PlaceOrderUseCase.execute(params)
    │  Business rules: cart not empty, address provided
    │  └── OrderRepositoryImpl.placeOrder()
    │        └── Simulates API call (1.5s delay)
    │        └── Saves order to AsyncStorage (order history)
    │  On success: CartRepositoryImpl.clearCart()
    │
    ▼ (navigation.replace → OrderConfirmation)
    │
OrderConfirmationScreen
    │  Animated success state
    │  Loads order details from local history
    │  Options: "Track Order" → OrderDetailScreen
    │           "Back to Restaurants" → MainTabs

─────────────────────────────────────────────────────────
FLOW 3: View Order History
─────────────────────────────────────────────────────────

OrderHistoryScreen
    │  GetOrderHistoryUseCase.execute()
    │    └── OrderRepositoryImpl.getOrderHistory()
    │          └── AsyncStorageService.get(orderHistory)
    │  Renders list of order cards
    │
    ▼ (tap an order)
    │
OrderDetailScreen
    │  Loads same order history, finds by ID
    │  Shows status, items, address, totals
```

---

## Core Infrastructure

### `src/core/config/`

#### `Environment.ts`
**Purpose:** Defines the `Environment` enum and helper functions.
**Why:** Centralizes environment detection. `resolveEnvironment()` converts the `APP_ENV` string from `.env` files into a typed enum, preventing string comparison bugs throughout the codebase.
**Used by:** `AppConfig.ts`, `ConsoleLoggerService.ts`

#### `AppConfig.ts`
**Purpose:** The single source of truth for all environment-specific configuration values.
**Why:** Instead of scattering `if (env === 'production')` checks everywhere, all config is in one typed object. Changing an API URL or timeout only requires editing this file.
**Pattern:** Configuration object per environment, selected at startup. Immutable after selection.
**Used by:** `AxiosHttpClient`, `RestaurantRepositoryImpl`, `InjectionContainer`

#### `FeatureFlags.ts`
**Purpose:** Controls which features are enabled per environment.
**Why:** Allows shipping incomplete features behind flags. `setRemoteOverrides()` enables remote flag updates (Firebase Remote Config) without an app release.
**Pattern:** Local defaults + remote override merge. Feature flags are checked at runtime, not compile time.
**Used by:** Any component that needs to conditionally show/hide features.

---

### `src/core/di/`

#### `ServiceLocator.ts`
**Purpose:** A lightweight IoC container — the app's dependency injection backbone.
**Why:** React Native's Metro bundler has issues with decorator-based DI (InversifyJS). This hand-rolled locator is zero-dependency, fully typed, and trivially mockable in tests.
**Key methods:**
- `register(token, factory)` — lazy singleton (created on first `resolve`)
- `registerSingleton(token, instance)` — eager singleton
- `registerTransient(token, factory)` — new instance per resolve
- `resolve<T>(token)` — retrieve dependency, throws if not registered (fail-fast)
- `reset()` — clears all registrations for test isolation

#### `ServiceTokens.ts`
**Purpose:** String constants used as DI keys.
**Why:** Prevents typo bugs. If you mistype a token, TypeScript catches it at compile time. Also serves as a registry of all injectable services.

#### `InjectionContainer.ts`
**Purpose:** The single place where all concrete implementations are wired to their interfaces.
**Why:** This is the only file that knows about both interfaces AND implementations. To swap an implementation (e.g., replace mock HTTP with real Axios), change only this file — nothing else needs to change.
**Order matters:** Infrastructure → Repositories → Use Cases (each layer depends on the previous).

---

### `src/core/error/`

#### `Failures.ts`
**Purpose:** Typed error value objects for the domain layer.
**Why:** Instead of catching generic `Error` objects, the domain layer works with typed failures. This forces callers to handle each error type explicitly and enables exhaustive switch statements in the UI.
**Hierarchy:**
```
Failure (abstract)
├── NetworkFailure      — device offline
├── ServerFailure       — HTTP 4xx/5xx
├── TimeoutFailure      — request timeout
├── CacheFailure        — storage read/write error
├── ParseFailure        — JSON deserialization error
├── ValidationFailure   — business rule violation
├── AuthFailure         — 401/403
├── NotFoundFailure     — 404
└── UnknownFailure      — catch-all
```

#### `Result.ts`
**Purpose:** A discriminated union `Result<T> = Success<T> | Failure_<T>`.
**Why:** Inspired by Rust's `Result<T, E>`. All repository and use case methods return `Result<T>` instead of throwing. This makes error handling explicit and composable.
**Usage:**
```typescript
const result = await useCase.execute();
if (result.isSuccess()) {
  const data = result.getValue();
} else {
  const failure = result.getFailure(); // typed Failure
}
```
**Helper functions:** `ok(value)`, `fail(failure)`, `isOk()`, `isFail()`

#### `AppException.ts`
**Purpose:** Typed exceptions thrown inside data sources.
**Why:** Data sources throw exceptions (they're at the infrastructure boundary). Repositories catch them and convert to Failures. This keeps the domain layer exception-free.
**Hierarchy:** `AppException` → `NetworkException`, `ServerException`, `TimeoutException`, `CacheException`, `ParseException`, `AuthException`

#### `ErrorHandler.ts`
**Purpose:** Converts raw exceptions into typed Failure objects.
**Why:** Single translation point between the data layer (exceptions) and domain layer (failures). All repositories call `mapExceptionToFailure(error)` in their catch blocks.

---

### `src/core/network/`

#### `IHttpClient.ts`
**Purpose:** The HTTP abstraction interface.
**Why:** All network calls go through this interface, not Axios directly. This makes it trivial to swap Axios for `fetch`, inject a mock in tests, or add a circuit breaker.
**Methods:** `get`, `post`, `put`, `patch`, `delete`, `setAuthToken`, `clearAuthToken`

#### `AxiosHttpClient.ts`
**Purpose:** The concrete Axios-based HTTP client implementation.
**Why Axios:** Supports interceptors (auth, logging, retry), cancellation tokens, and has excellent TypeScript support.
**Interceptor chain (in order):**
1. `AuthInterceptor` — attaches `Authorization: Bearer <token>` header
2. `LoggingInterceptor` — logs request/response (dev only, redacts auth header)
3. `ErrorTransformInterceptor` — converts Axios errors to typed AppExceptions
4. `RetryInterceptor` — retries on 5xx/network errors with exponential backoff

#### `interceptors/AuthInterceptor.ts`
**Purpose:** Injects the auth token into every outgoing request.
**Why:** Centralizes token management. The token is stored in memory (set via `setAuthToken()`). No component needs to manually add auth headers.

#### `interceptors/LoggingInterceptor.ts`
**Purpose:** Logs all HTTP traffic in development.
**Why:** Essential for debugging API issues. Redacts the `Authorization` header to prevent token leakage in logs.

#### `interceptors/RetryInterceptor.ts`
**Purpose:** Automatically retries failed requests with exponential backoff.
**Why:** Transient network failures (brief connectivity loss, server hiccup) should not surface as errors to the user. Retries on: network errors, 5xx, 429 (rate limit). Does NOT retry 4xx client errors.
**Formula:** `delay = baseDelay × 2^(attempt - 1)` (1s, 2s, 4s for 3 retries)

#### `interceptors/ErrorTransformInterceptor.ts`
**Purpose:** Converts Axios errors into typed AppExceptions.
**Why:** This is the boundary between Axios (infrastructure) and the app's error model. After this interceptor, no Axios-specific types leak into the rest of the app.

#### `ApiEndpoints.ts`
**Purpose:** All API URL path constants.
**Why:** Never hardcode URL strings in data sources. Centralized constants make API versioning and refactoring easy.

#### `IConnectivityService.ts` / `NetInfoConnectivityService.ts`
**Purpose:** Abstraction over network connectivity detection.
**Why:** Repositories use this to decide whether to hit the network or serve cached data. The interface hides `@react-native-community/netinfo` implementation details.

---

### `src/core/storage/`

#### `IStorageService.ts`
**Purpose:** Abstractions for both regular storage (`IStorageService`) and secure storage (`ISecureStorageService`).
**Why two interfaces:** Regular data (cached API responses, preferences) uses AsyncStorage. Sensitive data (auth tokens, keys) uses the device keychain/keystore. Different security requirements → different interfaces.

#### `AsyncStorageService.ts`
**Purpose:** `IStorageService` implementation using `@react-native-async-storage/async-storage`.
**Why:** All values are JSON-serialized. Errors are wrapped in `CacheException`. For high-frequency reads (cart state), this could be swapped with `MmkvStorageService` (react-native-mmkv) — same interface, 10x faster.

#### `KeychainStorageService.ts`
**Purpose:** `ISecureStorageService` implementation using `react-native-keychain`.
**Why Keychain:** iOS Keychain and Android Keystore are hardware-backed secure enclaves. Auth tokens stored here cannot be extracted even on rooted devices.

#### `StorageKeys.ts`
**Purpose:** All AsyncStorage and Keychain key constants.
**Why:** Prevents key collisions between features. Prefixed by feature (`cache:`, `cart:`, `orders:`, `prefs:`, `auth:`).

---

### `src/core/logging/`

#### `ILoggerService.ts`
**Purpose:** Structured logging abstraction with levels: `debug`, `info`, `warn`, `error`, `fatal`.
**Why:** Hides the concrete logging backend. Swap `ConsoleLoggerService` with `SentryLoggerService` in `InjectionContainer` without changing any call sites.
**Extra methods:** `setUserId()` for user-scoped logs, `addBreadcrumb()` for crash context.

#### `ConsoleLoggerService.ts`
**Purpose:** Development logger that writes to the JS console.
**Why:** In production (logging disabled), all methods are no-ops — zero performance cost. In development, logs are color-coded by level.

---

### `src/core/analytics/`

#### `IAnalyticsService.ts`
**Purpose:** Analytics event tracking abstraction.
**Why:** Hides Firebase Analytics, Mixpanel, Amplitude behind a single interface. Changing analytics providers requires only changing `InjectionContainer`.

#### `AnalyticsEvents.ts`
**Purpose:** All analytics event name constants.
**Why:** Prevents typos in event names. Makes it easy to audit what's tracked. Typed as a union so TypeScript catches invalid event names.

#### `NoOpAnalyticsService.ts`
**Purpose:** Development analytics that logs to console.
**Why:** Allows verifying analytics calls are made correctly without a real SDK. In production, replace with `FirebaseAnalyticsService`.

#### `NoOpCrashReportingService.ts`
**Purpose:** Crash reporting interface + no-op implementation.
**Why:** Separates the interface (`ICrashReportingService`) from the implementation. In production, replace with Sentry or Firebase Crashlytics.

---

### `src/core/theme/`

#### `AppColors.ts`
**Purpose:** All color design tokens.
**Why:** Never use raw hex strings in components. Token names convey semantic meaning (`primary`, `error`, `textSecondary`). A single file change updates colors app-wide.
**Categories:** Brand, Semantic (success/warning/error), Neutrals, Text, Rating, Overlays.

#### `AppSpacing.ts`
**Purpose:** Spacing scale (4pt grid), border radius, and shadow presets.
**Why:** Consistent spacing prevents visual inconsistency. All margins, paddings, and gaps use values from this scale.

#### `AppTypography.ts`
**Purpose:** Text style tokens (fontSize, fontWeight, lineHeight, color).
**Why:** All `<Text>` components use `AppText` with a `variant` prop that maps to these tokens. Typography changes are a single-file update.

---

### `src/core/widgets/`

#### `AppButton.tsx`
**Purpose:** The primary button component.
**Why:** Centralizes button styling, accessibility, loading state, and disabled state. Variants: `primary`, `secondary`, `outline`, `ghost`, `danger`. Meets WCAG AA minimum 48px touch target.

#### `AppText.tsx`
**Purpose:** Typography-aware Text wrapper.
**Why:** Enforces consistent typography. All text in the app uses `AppText` with a `variant` prop instead of raw `<Text>` with inline styles.

#### `AppInput.tsx`
**Purpose:** Accessible text input with label, error, and hint.
**Why:** Centralizes input styling, focus state, error state, and accessibility. The label is always associated with the input via `accessibilityLabel`.

#### `LoadingView.tsx`
**Purpose:** Centered loading spinner with optional message.
**Why:** Standardizes the loading state UI across all screens. `fullScreen=true` fills the screen; `false` fills its container.

#### `ErrorView.tsx`
**Purpose:** Standardized error state UI.
**Why:** Accepts a typed `Failure` (auto-extracts user-friendly message) or a raw string. Shows a retry button when `onRetry` is provided.

#### `EmptyView.tsx`
**Purpose:** Standardized empty state UI.
**Why:** Used when lists have no items (empty search, empty cart, no orders). Consistent visual language for empty states.

#### `RatingStars.tsx`
**Purpose:** Star rating display with optional numeric value and review count.
**Why:** Reused in both `RestaurantCard` and `RestaurantDetailScreen`. Accessible via `accessibilityLabel`.

#### `OfflineBanner.tsx`
**Purpose:** Persistent banner shown when the device is offline.
**Why:** Placed at the root level (in `App.tsx`) so it appears on all screens. Subscribes to `IConnectivityService` and animates in/out.

#### `TabBarIcon.tsx`
**Purpose:** Emoji-based tab bar icons.
**Why:** Avoids native linking requirements for vector icon libraries in the demo. Replace with `react-native-vector-icons` in production.

---

### `src/core/utils/`

#### `CacheUtils.ts`
**Purpose:** TTL-based cache validity check.
**Why:** Repositories store a timestamp alongside cached data. `isCacheValid(timestamp, ttlSeconds)` determines if the data is still fresh.

#### `FormatUtils.ts`
**Purpose:** Locale-aware formatting helpers.
**Why:** All currency and date formatting goes through these helpers. Swap locale strings here for i18n support. Functions: `formatCurrency`, `formatDate`, `formatTime`, `formatDeliveryTime`, `formatDistance`, `pluralize`.

#### `ValidationUtils.ts`
**Purpose:** Input validation helpers used in forms.
**Why:** Centralizes validation logic. Returns `null` on success, error string on failure. `sanitizeInput()` strips HTML tags before API calls.

---

## Features

### `src/features/restaurant_list/`

#### Domain Layer

**`domain/entities/Restaurant.ts`**
**Purpose:** The core `Restaurant` domain entity and related types.
**Why:** A pure TypeScript interface with zero dependencies. Represents the business concept of a restaurant. Stable — only changes when business rules change, never because of API or UI changes.
**Key types:** `Restaurant`, `RestaurantAddress`, `PriceRange`, `RestaurantFilter`, `RestaurantSearchParams`, `PaginatedRestaurants`

**`domain/repositories/IRestaurantRepository.ts`**
**Purpose:** The domain-layer contract for restaurant data.
**Why:** The domain defines WHAT data it needs; the data layer decides HOW to get it. This inversion (Dependency Inversion Principle) means the domain never imports from the data layer.

**`domain/usecases/GetRestaurantsUseCase.ts`**
**Purpose:** Retrieves a paginated list of restaurants.
**Why use cases:** Single place to add business rules. Independently testable without UI or network. Clear intent from the class name.

**`domain/usecases/SearchRestaurantsUseCase.ts`**
**Purpose:** Searches restaurants by name or cuisine.
**Business rule:** Query must be at least 2 characters. This validation lives in the use case (domain layer), not the UI — it's a business rule, not a UI concern.

#### Data Layer

**`data/models/RestaurantModel.ts`**
**Purpose:** The DTO (Data Transfer Object) mirroring the API JSON structure.
**Why separate model and entity:** API uses snake_case; domain uses camelCase. API may include fields the domain doesn't need. `restaurantModelToDomain()` is the single mapping function.

**`data/datasources/RestaurantRemoteDataSource.ts`**
**Purpose:** Fetches restaurant data from the API via `IHttpClient`.
**Why:** Only deals with HTTP calls and raw model types. Throws `AppException` on errors. Has no knowledge of caching, business rules, or UI.

**`data/datasources/RestaurantLocalDataSource.ts`**
**Purpose:** Manages the local cache for restaurant data.
**Why:** Implements cache-first strategy. Data is saved after every successful API call and served when offline or when TTL hasn't expired.

**`data/datasources/RestaurantMockDataSource.ts`**
**Purpose:** Returns hardcoded mock data for development/testing.
**Why:** Allows running the app without a real backend. 6 realistic mock restaurants with images, ratings, menus. Simulates network delay for realistic UX testing.

**`data/repositories/RestaurantRepositoryImpl.ts`**
**Purpose:** The concrete repository implementation.
**Responsibilities:**
1. Decide network vs cache (offline-first strategy)
2. Convert models to domain entities
3. Catch exceptions → convert to typed Failures
4. Cache successful network responses
**Why it uses mock in dev:** `config.environment === 'development'` → `RestaurantMockDataSource`. Change this in `InjectionContainer` to use the real API.

#### Presentation Layer

**`presentation/store/restaurantListStore.ts`**
**Purpose:** Zustand store with Immer middleware for the restaurant list state.
**Why Zustand:** Minimal boilerplate, no Provider needed, React-first, excellent TypeScript support.
**Why Immer:** Allows "mutating" state in reducers while keeping immutability under the hood.
**State shape:** `restaurants[]`, `status`, `failure`, `searchQuery`, `activeFilter`, `isSearchMode`, pagination state.
**Actions:** `loadRestaurants`, `refreshRestaurants`, `loadMoreRestaurants`, `searchRestaurants`, `applyFilter`, `clearSearch`

**`presentation/hooks/useRestaurantList.ts`**
**Purpose:** Creates the Zustand store with injected use cases and triggers initial load.
**Why a hook:** Resolves use cases from the DI container and creates the store. The store is memoized in a ref so it's not recreated on re-renders.

**`presentation/components/RestaurantCard.tsx`**
**Purpose:** Displays a single restaurant in the list.
**Why `React.memo`:** Prevents re-renders when other list items update. The card only re-renders when its specific restaurant data changes.
**Accessibility:** The entire card is a single touchable with a descriptive `accessibilityLabel` combining name, cuisine, rating, and delivery time.

**`presentation/components/SearchBar.tsx`**
**Purpose:** Debounced search input.
**Why debounce in parent:** The `SearchBar` component is pure (no debounce logic). Debounce is handled in `RestaurantListScreen` via `useRef<setTimeout>`. This keeps the component reusable.

**`presentation/components/FilterChips.tsx`**
**Purpose:** Horizontal scrollable filter chips for cuisine type filtering.
**Why:** Toggle behavior — selecting a chip again deselects it. Accessible via `accessibilityRole="tab"` and `accessibilityState.selected`.

**`presentation/screens/RestaurantListScreen.tsx`**
**Purpose:** The main browse screen — the app's primary entry point.
**Architecture:** Pure view component. All state lives in `useRestaurantList`. The screen renders state and dispatches actions.
**Performance:** `FlatList` with `keyExtractor`, `removeClippedSubviews`, `maxToRenderPerBatch=10`, `windowSize=10`. Pull-to-refresh and infinite scroll pagination.

---

### `src/features/restaurant_detail/`

**`domain/entities/MenuItem.ts`**
**Purpose:** Domain entities for menu items, categories, and customizations.
**Key types:** `MenuItem`, `MenuItemCustomization`, `CustomizationOption`, `MenuCategory`, `RestaurantMenu`

**`domain/usecases/GetRestaurantDetailUseCase.ts`**
**Purpose:** Fetches full restaurant details.
**Why reuse IRestaurantRepository:** Restaurant detail is part of the same data domain. No need for a separate repository.

**`data/datasources/MenuMockDataSource.ts`**
**Purpose:** Provides realistic mock menu data for 3 restaurants (Italian, Japanese, American).
**Why:** Allows testing the full add-to-cart flow without a real API. Each restaurant has 2-3 categories with 2-5 items each.

**`presentation/store/restaurantDetailStore.ts`**
**Purpose:** Zustand store for restaurant detail + menu state.
**Why `Promise.allSettled`:** Loads restaurant info and menu in parallel. If menu fails, restaurant info still shows.

**`presentation/components/MenuItemCard.tsx`**
**Purpose:** Displays a single menu item with add-to-cart action.
**Why dietary badges:** V (vegetarian), VG (vegan), GF (gluten-free) badges help users with dietary restrictions quickly identify suitable items.
**Cart quantity:** Shows how many of this item are already in the cart (from `useCartActions.getItemQuantity`).

**`presentation/screens/RestaurantDetailScreen.tsx`**
**Purpose:** Shows restaurant info, menu categories, and add-to-cart actions.
**Why `SectionList`:** Each menu category is a section header. `stickySectionHeadersEnabled` keeps the current category visible while scrolling.
**Why `Promise.allSettled`:** Restaurant info and menu load in parallel for faster perceived performance.

---

### `src/features/cart/`

**`domain/entities/Cart.ts`**
**Purpose:** Cart domain entity with business logic functions.
**Business rules:**
- Cart can only contain items from ONE restaurant
- `buildCartItem()` calculates item subtotal including customizations
- `calculateCartTotals()` computes subtotal, tax (8.75%), delivery fee, total
**Why pure functions:** `buildCartItem` and `calculateCartTotals` are pure functions (no side effects), making them trivially testable.

**`domain/repositories/ICartRepository.ts`**
**Purpose:** Domain contract for cart operations.
**Methods:** `getCart`, `addItem`, `removeItem`, `updateItemQuantity`, `clearCart`

**`domain/usecases/`** (5 use cases)
- `GetCartUseCase` — loads current cart
- `AddToCartUseCase` — adds item (handles cross-restaurant conflict)
- `RemoveFromCartUseCase` — removes item
- `UpdateCartItemUseCase` — quantity ≤ 0 triggers remove
- `ClearCartUseCase` — empties cart (called after order placement)

**`data/repositories/CartRepositoryImpl.ts`**
**Purpose:** Persists cart state to AsyncStorage.
**Business rule:** Adding an item from a different restaurant clears the cart first (prevents mixed-restaurant orders).
**Why AsyncStorage:** Cart survives app restarts. Users don't lose their cart if they close the app.

**`presentation/store/cartStore.ts`**
**Purpose:** Zustand store for cart state.
**Why global singleton:** The cart is shared across multiple screens (tab bar badge, restaurant detail, cart screen, checkout). A feature-scoped store would require prop drilling.

**`presentation/store/cartStoreInstance.ts`**
**Purpose:** Creates and exports the global cart store singleton.
**Why separate file:** Prevents circular imports between the store factory and the singleton instance.

**`presentation/hooks/useCartActions.ts`**
**Purpose:** Exposes cart mutation actions and item quantity lookup.
**Why separate from state:** Components that only need to add items (RestaurantDetailScreen) don't re-render when cart totals change.

**`presentation/hooks/useCartItemCount.ts`**
**Purpose:** Returns only the cart item count for the tab bar badge.
**Why:** Subscribes only to `cart.itemCount` — the tab bar doesn't re-render when item prices change, only when the count changes.

**`presentation/components/CartItemRow.tsx`**
**Purpose:** Displays a cart item with quantity stepper.
**Why:** Decrement to 0 removes the item (shows trash icon instead of minus). Wrapped in `React.memo` to prevent re-renders of unchanged items.

**`presentation/screens/CartScreen.tsx`**
**Purpose:** Cart review screen with item list and order summary.
**Why FlatList:** Efficient rendering even with many cart items. Shows empty state with CTA to browse restaurants.

---

### `src/features/order/`

**`domain/entities/Order.ts`**
**Purpose:** Order domain entity with status types and display helpers.
**Key types:** `Order`, `OrderStatus`, `DeliveryAddress`, `PlaceOrderParams`
**Display helpers:** `ORDER_STATUS_LABELS` and `ORDER_STATUS_ICONS` maps for UI rendering.

**`domain/usecases/PlaceOrderUseCase.ts`**
**Purpose:** Orchestrates order placement and cart clearing.
**Business rules:**
1. Cart must not be empty
2. Delivery address is required
3. On success, clear the cart (via `ICartRepository.clearCart()`)
**Why use case orchestrates two repositories:** The use case is the right place for cross-repository operations. Neither repository should know about the other.

**`domain/usecases/GetOrderHistoryUseCase.ts`**
**Purpose:** Retrieves order history from local storage.

**`data/repositories/OrderRepositoryImpl.ts`**
**Purpose:** Places orders (mock) and manages order history in AsyncStorage.
**Why mock:** Simulates a 1.5s API call delay for realistic UX. Generates a unique order ID with timestamp. Saves to local history so the Orders tab shows past orders.

**`presentation/screens/CheckoutScreen.tsx`**
**Purpose:** Delivery address form and order placement.
**Validation:** Client-side validation with `validateRequired()` before calling the use case. Use case applies additional business-rule validation.
**Why `ScrollView`:** Form fields may exceed screen height on small devices.

**`presentation/screens/OrderConfirmationScreen.tsx`**
**Purpose:** Animated success screen after order placement.
**Why `navigation.replace`:** Prevents going back to checkout after placing an order. The back button goes to the restaurant list instead.
**Animation:** Spring scale + fade in sequence for the success icon.

**`presentation/screens/OrderHistoryScreen.tsx`**
**Purpose:** List of past orders with status badges.
**Status colors:** Green for delivered, red for cancelled, orange for in-progress.

**`presentation/screens/OrderDetailScreen.tsx`**
**Purpose:** Full order details: status, items, delivery address, payment breakdown.

---

### `src/features/splash/`

**`presentation/screens/SplashScreen.tsx`**
**Purpose:** App launch screen with animated logo.
**Why:** Provides visual continuity during DI initialization. In production, this is where you'd check auth state and route to login or home accordingly.
**Animation:** Spring scale + fade in for the logo. Navigates to `MainTabs` after 2 seconds.

---

### Root Files

**`src/App.tsx`**
**Purpose:** The root React component.
**Responsibilities:**
1. Calls `initializeDependencies()` — wires the entire DI container
2. Shows loading UI during async initialization
3. Shows error UI if DI fails (fail-fast, visible error)
4. Wraps everything in `GestureHandlerRootView` and `SafeAreaProvider`
5. Renders `OfflineBanner` at root level (visible on all screens)
6. Renders `AppNavigator`

**`index.js`**
**Purpose:** React Native entry point. Registers the `App` component.
**Why minimal:** All initialization logic is in `App.tsx`. `index.js` only does `AppRegistry.registerComponent`.
**Important:** `import 'react-native-gesture-handler'` must be the first import.

**`app.json`**
**Purpose:** App name configuration used by `AppRegistry`.

---

## Design Decisions

### Why Zustand over Redux?
- **Less boilerplate:** No actions, reducers, selectors, dispatchers to wire up
- **No Provider needed:** Stores are accessed directly, no context wrapping
- **Immer built-in:** `zustand/middleware/immer` enables mutable-style updates
- **TypeScript-first:** Excellent type inference
- **Smaller bundle:** ~1KB vs Redux's ~7KB

### Why Clean Architecture?
- **Testability:** Each layer is independently testable
- **Replaceability:** Swap Axios for fetch, AsyncStorage for MMKV, mock for real API — without touching domain or presentation code
- **Clarity:** The folder structure communicates intent. `domain/` = business rules, `data/` = infrastructure, `presentation/` = UI

### Why Result<T> instead of try/catch?
- **Explicit error handling:** Callers cannot ignore errors (unlike exceptions)
- **Type safety:** The compiler knows the success type AND the failure type
- **No exception propagation:** Errors don't silently bubble up through layers
- **Composable:** `result.map()` and `result.flatMap()` chain operations

### Why a custom ServiceLocator instead of InversifyJS?
- **Metro compatibility:** InversifyJS uses decorators which Metro's transpiler can struggle with
- **Zero dependencies:** No runtime overhead
- **Full control:** Easy to add features (scoped instances, lazy loading)
- **Test-friendly:** `serviceLocator.reset()` clears all registrations between tests

### Why mock data sources in development?
- **No backend needed:** The app runs fully offline with realistic data
- **Faster iteration:** No API contract needed during UI development
- **Easy to swap:** Change one line in `InjectionContainer` to use the real API
- **Deterministic tests:** Mock data is predictable

---

## Data Flow Diagrams

### Add to Cart Flow
```
User taps "+ Add" on MenuItemCard
    │
    ▼
useCartActions.addItem(menuItem, restaurant)
    │
    ▼
cartStore.addItem(menuItem, restaurant)
    │
    ▼
AddToCartUseCase.execute({menuItem, restaurant})
    │
    ▼
CartRepositoryImpl.addItem(menuItem, restaurantId, restaurantName)
    │  ├── getCart() from AsyncStorage
    │  ├── If different restaurant → clear cart
    │  ├── If item exists → increment quantity
    │  ├── If new item → append to items[]
    │  ├── Recalculate totals (subtotal, tax, deliveryFee, total)
    │  └── save to AsyncStorage
    │
    ▼
Result<Cart> → ok(updatedCart)
    │
    ▼
cartStore state updated (Immer mutation)
    │
    ├── CartScreen re-renders with new items
    ├── Tab bar badge updates (useCartItemCount)
    └── MenuItemCard shows updated quantity (useCartActions.getItemQuantity)
```

### Search Flow
```
User types in SearchBar
    │
    ▼
handleSearchChange(text) [debounced 400ms]
    │
    ▼
restaurantListStore.searchRestaurants(query)
    │  └── status = 'loading'
    │
    ▼
SearchRestaurantsUseCase.execute({query})
    │  └── Validates: query.length >= 2
    │
    ▼
RestaurantRepositoryImpl.searchRestaurants(query)
    │  └── RestaurantMockDataSource.searchRestaurants(query)
    │        └── Filters by name, cuisine, tags (case-insensitive)
    │
    ▼
Result<PaginatedRestaurants>
    │
    ▼
Store updates: restaurants = filtered results, status = 'success'
    │
    ▼
FlatList re-renders with filtered RestaurantCard list
```

### Offline Flow
```
User opens app (device offline)
    │
    ▼
RestaurantListScreen mounts → loadRestaurants()
    │
    ▼
RestaurantRepositoryImpl.getRestaurants()
    │
    ▼
NetInfoConnectivityService.isConnected() → false
    │
    ▼
RestaurantLocalDataSource.getCachedRestaurants(ttl * 10)
    │  └── Checks timestamp: is cache < 10× TTL old?
    │
    ├── Cache exists → ok(cachedData)
    │     └── Screen shows cached restaurants
    │         OfflineBanner shows "You're offline — showing cached data"
    │
    └── No cache → fail(NetworkFailure)
          └── Screen shows ErrorView with "No internet connection" message
```

---

## NFR Coverage Summary

| NFR | Implementation |
|-----|---------------|
| Multi-environment | `AppConfig.ts` — 4 environments with typed config |
| Feature flags | `FeatureFlags.ts` — local defaults + remote override |
| Abstraction | All services behind interfaces (`IHttpClient`, `IStorageService`, etc.) |
| Security | `KeychainStorageService` for tokens, `sanitizeInput()` for user input |
| Performance | `React.memo`, `FlatList` optimizations, lazy DI registration |
| Offline support | Cache-first strategy, TTL validation, `OfflineBanner` |
| Error handling | `Result<T>`, typed `Failure` hierarchy, `ErrorView` |
| Observability | `ILoggerService` with breadcrumbs, `IAnalyticsService`, `ICrashReportingService` |
| Accessibility | `accessibilityRole`, `accessibilityLabel`, 48px touch targets, `accessibilityState` |
| State management | Zustand + Immer — predictable, immutable, testable |
| Dependency injection | Custom `ServiceLocator` — lazy, typed, mockable |
| Network layer | Axios + 4 interceptors (auth, logging, retry, error transform) |
| Testing | All layers independently testable, DI mockable via `serviceLocator.reset()` |
| Theming | `AppColors`, `AppTypography`, `AppSpacing` design tokens |
| Code quality | TypeScript strict mode, ESLint, Prettier |
| Internationalization | `FormatUtils` for locale-aware formatting (i18n-ready) |
| Validation | `ValidationUtils` + use case business rule validation |
| Pagination | Cursor-based pagination in `GetRestaurantsUseCase` |
| Retry | Exponential backoff in `RetryInterceptor` |
| Cache invalidation | TTL-based in `CacheUtils.isCacheValid()` |
