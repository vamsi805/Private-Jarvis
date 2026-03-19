# React Native App Walkthrough: File by File Explanation

This document provides a comprehensive, line-by-line walkthrough of a simple React Native application. Understanding how each file fits together is crucial for building, debugging, and extending React Native apps. We'll cover the complete application lifecycle from tapping the app icon to rendering your first component.

---

## Table of Contents

1. [Simple React Native App Structure](#1-simple-react-native-app-structure)
2. [Entry Point: index.js Deep Dive](#2-entry-point-indexjs-deep-dive)
3. [Root Component: App.tsx Deep Dive](#3-root-component-apptsx-deep-dive)
4. [App Configuration: app.json](#4-app-configuration-appjson)
5. [Android: MainActivity.kt](#5-android-mainactivitykt)
6. [Android: MainApplication.kt](#6-android-mainapplicationkt)
7. [Android: AndroidManifest.xml](#7-android-androidmanifestxml)
8. [iOS: AppDelegate.swift](#8-ios-appdelegateswift)
9. [When Each Component is Called](#9-when-each-component-is-called)
10. [Common Patterns Explained](#10-common-patterns-explained)

---

## 1. Simple React Native App Structure

Before diving into code, let's understand the complete file structure of a React Native application and why each piece exists.

```
SimpleApp/
├── index.js                 # JavaScript entry point - where React Native starts executing JS
├── App.tsx                 # Root React component - your main UI code
├── app.json               # App configuration metadata
├── package.json           # NPM dependencies and scripts
├── tsconfig.json          # TypeScript compiler configuration
├── babel.config.js        # Babel transpiler configuration (JSX/ES6+ transform)
├── metro.config.js         # Metro bundler configuration (how JS is packaged)
├── .watchmanconfig         # Watchman file watching configuration
├── jest.config.js          # Jest testing framework configuration
├── __tests__/              # Unit tests directory
│   └── App.test.tsx
├── android/                # Android native project (generated, rarely edited)
│   ├── app/
│   │   ├── build.gradle    # Gradle build configuration for the app module
│   │   ├── proguard-rules.pro  # ProGuard obfuscation rules
│   │   └── src/main/
│   │       ├── AndroidManifest.xml  # Android app manifest (permissions, components)
│   │       ├── res/        # Android resources (icons, strings, styles)
│   │       └── java/com/simpleapp/
│   │           ├── MainActivity.kt   # Main Android activity (entry point for Android)
│   │           └── MainApplication.kt # Android Application class (React Native setup)
│   ├── build.gradle        # Gradle root build configuration
│   ├── settings.gradle     # Gradle project settings
│   ├── gradle.properties    # Gradle properties (SDK versions, flags)
│   └── gradle/              # Gradle wrapper scripts
└── ios/                    # iOS native project (generated, rarely edited)
    ├── SimpleApp/          # iOS project folder
    │   ├── AppDelegate.swift      # iOS app delegate (entry point for iOS)
    │   ├── Info.plist            # iOS app configuration (permissions, URL schemes)
    │   ├── SimpleApp.xcodeproj/   # Xcode project file
    │   └── SimpleApp.xcworkspace/ # Xcode workspace ( CocoaPods integration)
    ├── Podfile             # CocoaPods dependencies
    └── Pods/               # CocoaPods managed dependencies
```

### Why This Structure?

**JavaScript Side (top-level files):**
- `index.js` - The universal entry point. Whether you're on Android, iOS, or even testing, this is where execution begins.
- `App.tsx` - Your root React component. Contains all your business logic and UI.
- `app.json` - Metadata that native code reads to know about your app.
- `package.json` - Declares dependencies so `npm install` can fetch them.
- `babel.config.js`, `metro.config.js` - Build tool configurations that transform your modern JS into runnable code.

**Android Side (`android/`):**
- `MainActivity.kt` - The single Android "activity" that hosts your React Native app.
- `MainApplication.kt` - The Android Application class, initialized before any activity.
- `AndroidManifest.xml` - Declares app permissions, activities, and system integration.

**iOS Side (`ios/`):**
- `AppDelegate.swift` - The iOS application delegate that manages app lifecycle.
- `Info.plist` - iOS configuration file for permissions, URL schemes, and metadata.

---

## 2. Entry Point: index.js Deep Dive

The `index.js` file is the entry point for React Native's JavaScript runtime. It's the first JavaScript code that executes when your app launches.

```javascript
// index.js

// ============================================
// LINE 1: Import AppRegistry from react-native
// ============================================
import { AppRegistry } from 'react-native';
```

**What is AppRegistry?**
`AppRegistry` is the JavaScript module that bridges your React code with the native side of React Native. Think of it as the registration desk for your app. Before React Native can display anything, it needs to know "here's the component to render."

**Why do we import it?**
Every React Native app must call `AppRegistry.registerComponent()` to tell the framework which component is the root of your application. Without this import, you couldn't register your app.

```javascript
// ============================================
// LINE 2: Import the default export from ./App
// ============================================
import App from './App';
```

**Where is App?**
`App` comes from `./App` which resolves to `App.tsx` (TypeScript) or `App.js`. The `./` means "same directory as this file."

**What does default export mean?**
In JavaScript/TypeScript modules, you can have multiple named exports (`export const foo`) and one default export (`export default`). When you write `import App from './App'`, you're importing the default export. This is a convention that says "this is the main thing this module exports." If `App.tsx` has `export default App`, then the import works. If it only had `export const App`, this import would fail.

```javascript
// ============================================
// LINE 3: Destructure 'name' from app.json
// ============================================
import { name as appName } from './app.json';
```

**What is app.json?**
`app.json` is a JSON file containing app configuration. It lives in the project root and contains metadata like the app's internal name and display name.

**Why do we need name?**
The `name` field in `app.json` is the app's internal identifier (usually in PascalCase like "SimpleApp"). This must match what we tell `AppRegistry.registerComponent()`. It's also used by native code to identify the app component.

```javascript
// ============================================
// LINE 5: Register the app with React Native
// ============================================
AppRegistry.registerComponent(appName, () => App);
```

**What does registerComponent do?**
`AppRegistry.registerComponent()` performs two critical tasks:

1. **Stores the component**: It saves your `App` component in React Native's internal registry, associated with `appName`.

2. **Makes it available to native code**: On the native side, when Android's `MainActivity` or iOS's `AppDelegate` ask React Native to "run the app," it looks up the component registered with `appName`.

**When is this called?**
This executes immediately when the JavaScript bundle loads, which happens after the native shell app launches. The JavaScript thread is separate from the main/UI thread, so this runs in the background as part of app initialization.

**What happens after registration?**
1. The native side is notified that registration is complete
2. React Native creates a React instance
3. Your `App` component function is called (rendering begins)
4. The virtual component tree is created
5. Native views are created and added to the screen

---

## 3. Root Component: App.tsx Deep Dive

`App.tsx` is your root React component. This is where you'll spend most of your time writing code.

```tsx
// App.tsx

// ============================================
// LINE 1: Import React from 'react'
// ============================================
import React from 'react';
```

**Why do we need React?**
Even though you're not calling `React.createElement()` directly (JSX handles this), React must be in scope for JSX to work. When you write `<Text>Hello</Text>`, it transpiles to `React.createElement(Text, null, "Hello")`. Without importing React, the transpiled code would fail with "React is not defined."

**What is JSX?**
JSX is a syntax extension that lets you write HTML-like code in JavaScript. It's not HTML though:
- `className` instead of `class` (class is a reserved word in JavaScript)
- `onClick` instead of `onclick` (camelCase is JavaScript convention)
- You can embed JavaScript expressions in curly braces `{likeThis}`

```tsx
// ============================================
// LINES 3-9: Import React Native components
// ============================================
import {
  SafeAreaView,
  Text,
  Button,
  StyleSheet,
} from 'react-native';
```

**Where do these components come from?**
React Native doesn't have a DOM. Instead, it provides a set of built-in components that map to native UI elements:

- `SafeAreaView` - A view that respects safe area insets (notch, home indicator)
- `Text` - Displays text, supports styling and touch handling
- `Button` - A pre-styled, accessible button component
- `StyleSheet` - An API for creating and managing styles

**What are native components?**
Each React Native component (`<Text>`, `<View>`, `<Button>`) corresponds to actual native UI elements:
- On iOS: UILabel, UIView, UIButton (via RCTBridge)
- On Android: TextView, View, Button

When you render `<Text>Hello</Text>`, React Native creates a native UILabel (iOS) or TextView (Android).

```tsx
// ============================================
// LINES 12-29: Define the App functional component
// ============================================
const App = () => {
```

**What is a functional component?**
A functional component is a JavaScript function that returns JSX (what looks like HTML). It's called "functional" because it's literally a function. Prior to React 16.8, functional components couldn't have state; now they can use hooks.

**When is this function called?**
The `App` function is called by React when it's time to render your component. This happens:
1. Initially when the app starts
2. Whenever state changes (triggering re-render)
3. Whenever props change (if it were receiving any)

```tsx
  // useState hook for managing count state
  const [count, setCount] = React.useState(0);
```

**What is useState?**
`useState` is a React hook that lets you add state to functional components. It returns an array with two elements:
- `count` - The current state value
- `setCount` - A function to update the state

**Why do we import React separately?**
React hooks like `useState` come from the `react` package, not `react-native`. We need both imports because:
- `react` provides hooks (`useState`, `useEffect`, etc.)
- `react-native` provides native components (`View`, `Text`, etc.)

**Why doesn't count update immediately?**
React batches state updates for performance. When you call `setCount(count + 1)`:
1. React marks the component as needing re-render
2. React continues executing the current function
3. After the function returns, React calculates the new state
4. React schedules a re-render with the new state

This is why `console.log(count)` immediately after `setCount()` would still show the old value.

```tsx
  // Event handler for button press
  const onPress = () => {
    setCount(count + 1);
  };
```

**What does setCount do?**
`setCount` is the "setter" function from useState. Calling it:
1. Signals React to re-render this component
2. Provides the new value for `count` in the next render
3. Is non-blocking (doesn't pause execution)

```tsx
  // Return JSX - the component's UI description
  return (
    <SafeAreaView style={styles.container}>
      <Text>Count: {count}</Text>
      <Button title="Increment" onPress={onPress} />
    </SafeAreaView>
  );
};
```

**What is JSX return?**
The `return` statement outputs JSX, which describes what the UI should look like. This isn't HTML being rendered directly; it's a description that React transforms into React elements.

**Why is it different from HTML?**
- Attributes are camelCase (`onPress`, `style`, `accessibilityLabel`)
- Styles are objects or references, not CSS strings
- All elements must be properly closed (`<Text>` has `</Text>`)
- Components must return a single root element (or an array/fragment)

```tsx
// Export the component for use in index.js
export default App;
```

**What does default export mean?**
This makes `App` the default export of this module. When another file does `import App from './App'`, it gets this component.

```tsx
// ============================================
// STYLE SHEET DEFINITION
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

**What is StyleSheet.create?**
`StyleSheet.create()` is React Native's way of creating styles. It:
1. Validates the style object (catches typos in property names)
2. Optimizes styles for performance (creates style IDs, enables style caching)
3. Treats styles as immutable (improves reconciliation performance)

**Why use StyleSheet instead of inline styles?**
- Performance: Styles are created once, not on every render
- Validation: Typos become errors, not silent failures
- Organization: Styles are separated from markup
- Reuse: Multiple components can reference the same style object

---

## 4. App Configuration: app.json

`app.json` is the central configuration file for your React Native application. It's read by both JavaScript and native code.

```json
{
  "name": "SimpleApp",
  "displayName": "Simple App"
}
```

### Field Explanations

**`name` (required)**
- **What it does**: Sets the internal name of your app
- **Constraints**: Must be PascalCase (e.g., "SimpleApp", not "simpleapp" or "Simple-App")
- **Where it's used**: 
  - `index.js` imports it for `AppRegistry.registerComponent()`
  - Android's `MainActivity.getMainComponentName()` returns this
  - iOS's `RCTRootView` moduleName parameter
- **Example use case**: If you change this, you must update it everywhere

**`displayName` (optional but recommended)**
- **What it does**: Sets how your app appears on the device home screen
- **Where it's used**: 
  - iOS: Shown below the app icon
  - Android: Appears in task switcher and app settings
- **Example**: "Simple App" (spaces allowed)

### Additional Common Fields

```json
{
  "name": "SimpleApp",
  "displayName": "Simple App",
  "version": "1.0.0",
  "buildNumber": "1",
  "app.json": "2.0",
  "orientation": "portrait",
  "icon": "./assets/icon.png",
  "splash": {
    "image": "./assets/splash.png",
    "resizeMode": "contain",
    "backgroundColor": "#ffffff"
  }
}
```

**`version`** - User-facing version string (shown in app stores)
**`buildNumber`** - Internal build identifier (increment for each build)
**`orientation`** - "portrait", "landscape", or "default"
**`icon`** - Path to app icon image

---

## 5. Android: MainActivity.kt

`MainActivity.kt` is the entry point for Android. It's the activity that launches when users tap your app icon.

```kotlin
// MainActivity.kt

// ============================================
// LINE 1: Package declaration
// ============================================
package com.simpleapp
```

**What is a package?**
In Kotlin/Java, a package is a namespace that organizes code. `com.simpleapp` should match your app's application ID. This is typically defined in `android/app/build.gradle` as `applicationId`.

```kotlin
// ============================================
// IMPORTS: React Native classes
// ============================================
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
```

**Why these imports?**
- `ReactActivity` - The base class for activities that host React Native
- `ReactActivityDelegate` - Handles the delegation of React Native lifecycle
- `DefaultReactActivityDelegate` - Default implementation for creating the React instance

```kotlin
// ============================================
// CLASS DECLARATION: MainActivity extends ReactActivity
// ============================================
class MainActivity : ReactActivity() {
```

**What is ReactActivity?**
`ReactActivity` is a base class provided by React Native that handles the integration between Android's activity system and React Native's JavaScript runtime. It provides methods for lifecycle events and React Native initialization.

**What does `:` mean in Kotlin?**
In Kotlin, `:` is used for:
- Type declarations: `MainActivity : ReactActivity()` means "MainActivity inherits from ReactActivity"
- Type annotations: `val name: String = "John"`
- Interface implementation: `class MainActivity : ReactActivity(), SomeInterface`

```kotlin
  // ============================================
  // METHOD: getMainComponentName()
  // ============================================
  override fun getMainComponentName(): String = "SimpleApp"
```

**What is this used for?**
This method returns the name of the JavaScript component that should be loaded as the root. It must match:
- The `name` field in `app.json`
- What was passed to `AppRegistry.registerComponent()` in `index.js`

**When is this called?**
This is called during React Native initialization, after the activity is created but before the JavaScript bundle is loaded.

```kotlin
  // ============================================
  // METHOD: createReactActivityDelegate()
  // ============================================
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(
          this,
          mainComponentName,
          fabricEnabled
      )
```

**What is ReactActivityDelegate?**
The delegate is responsible for:
1. Loading the JavaScript bundle
2. Creating the React instance
3. Managing the React Native lifecycle
4. Handling the "reload" and "dev menu" functionality

**What is fabricEnabled?**
Fabric is React Native's New Architecture rendering system. `fabricEnabled` is a boolean that determines whether to use:
- `true`: New Architecture (Fabric renderer)
- `false`: Old Architecture (Paper renderer)

This comes from `DefaultNewArchitectureEntryPoint.fabricEnabled` which reads from `BuildConfig.IS_NEW_ARCHITECTURE_ENABLED`.

---

## 6. Android: MainApplication.kt

`MainApplication.kt` is the Android Application class. It's created before any activity and sets up React Native's native environment.

```kotlin
// MainApplication.kt

package com.simpleapp

// ============================================
// IMPORTS: Android and React Native classes
// ============================================
import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.soloader.SoLoader
```

**Why these imports?**
- `Application` - Base class for Android applications
- `ReactApplication` - Interface that exposes `getReactNativeHost()`
- `ReactHost` - Manages the React Native instance
- `ReactNativeHost` - Configuration for a single React Native instance
- `PackageList` - Automatically collects all ReactPackage implementations
- `SoLoader` - Facebook's native library loader

```kotlin
// ============================================
// CLASS DECLARATION: MainApplication
// ============================================
class MainApplication : Application(), ReactApplication {
```

**Why does MainApplication extend Application?**
Every Android app must have an Application class. The system creates it before any activity. By extending `Application`, we can:
1. Initialize React Native during app startup
2. Provide configuration to activities via `getReactNativeHost()`

**What does `implements ReactApplication` mean?**
`ReactApplication` is an interface that requires implementing `getReactNativeHost()`. This method is how Android's activity system accesses the React Native configuration.

```kotlin
  // ============================================
  // PROPERTY: reactNativeHost
  // ============================================
  override val reactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {
```

**What is reactNativeHost?**
`ReactNativeHost` is a configuration object that defines how React Native behaves in your app. It specifies:
- Which packages are available
- Where the JS entry point is
- Whether dev support is enabled
- New Architecture settings

**Why do we override it?**
The default `ReactNativeHost` implementation doesn't know about our specific app. We override it to provide our configuration.

```kotlin
    // ============================================
    // METHOD: getPackages()
    // ============================================
    override fun getPackages(): List<ReactPackage> = CopyOnWriteArrayList<ReactPackage>().apply {
        addAll(PackageList(this@MainApplication).packages)
    }
```

**What packages are added?**
`PackageList` automatically discovers all React Native packages that have been registered, including:
- Core React Native packages (for views, text, images, etc.)
- Any third-party packages you've installed (react-navigation, async-storage, etc.)
- Packages you manually add

**What is PackageList?**
`PackageList` is a React Native class that uses reflection to find all classes implementing `ReactPackage`. It generates this list at compile time, so new packages are automatically included.

**What is CopyOnWriteArrayList?**
A thread-safe array list. React Native may access this list from multiple threads (JS thread, UI thread), so thread safety is important.

```kotlin
    // ============================================
    // METHOD: getJSMainModuleName()
    // ============================================
    override fun getJSMainModuleName(): String = "index"
```

**What does this point to?**
This returns the module name of the JS entry point. `"index"` means it will load `index.js` (or `index.tsx` if using TypeScript). This must match the file that calls `AppRegistry.registerComponent()`.

**What if we changed it?**
If you changed it to `"main"`, React Native would look for `main.js` or `main.tsx` as the entry point instead of `index.js`.

```kotlin
    // ============================================
    // METHOD: getUseDeveloperSupport()
    // ============================================
    override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG
```

**What is BuildConfig?**
`BuildConfig` is a class auto-generated by Gradle that contains build-time constants:
- `DEBUG` - `true` if this is a debug build
- `VERSION_CODE` - Integer version code
- `VERSION_NAME` - String version name
- `IS_NEW_ARCHITECTURE_ENABLED` - Whether New Architecture is enabled
- `IS_HERMES_ENABLED` - Whether Hermes engine is enabled

**Why do we need developer support?**
Developer support enables:
- In-app dev menu (shake device or Cmd+M)
- Live reload and hot reload
- Remote debugging via Chrome DevTools
- Better error messages and stack traces

In release builds (`BuildConfig.DEBUG = false`), these are disabled for security and performance.

```kotlin
    override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
    override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
```

**What is New Architecture?**
The New Architecture is React Native's modern rendering system with:
- **Fabric**: New rendering system with synchronized UI
- **TurboModules**: Improved native module system
- **Concurrent React**: Better handling of concurrent operations

**What is Hermes?**
Hermes is a JavaScript engine optimized for React Native. It:
- Precompiles JS to bytecode during build
- Reduces app startup time
- Decreases memory usage
- Improves performance

```kotlin
  // ============================================
  // METHOD: onCreate()
  // ============================================
  override fun onCreate() {
    super.onCreate()
    SoLoader.init(this, false)
```

**What is SoLoader?**
`SoLoader` is Facebook's native library loader. It handles loading `.so` (shared object) files, which are compiled native libraries. React Native's core and many libraries include native C++ code.

**Why do we initialize it?**
Native libraries must be loaded before they're used. `SoLoader.init(this, false)`:
- `this` - The application context
- `false` - Don't require native code to be prelinked (enables better debugging)

```kotlin
    // Load New Architecture entry point if enabled
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      load()
    }
  }
}
```

**What does load() do?**
`load()` from `DefaultNewArchitectureEntryPoint` initializes the New Architecture components:
- Sets up Fabric renderer
- Configures C++ bridges
- Enables TurboModules

---

## 7. Android: AndroidManifest.xml

`AndroidManifest.xml` is the configuration file that tells Android about your app's components, permissions, and system requirements.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Network access permission -->
    <uses-permission android:name="android.permission.INTERNET" />
```

**What permissions do we need?**
Permissions declare what your app is allowed to do. `INTERNET` is needed for:
- Fetching JS bundle from dev server
- Making network requests (fetch, axios)
- WebSocket connections (live reload, debugging)

```xml
    <!-- Microphone permission -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
```

**Why would we need microphone?**
This permission is needed for:
- Voice calling features
- Audio recording
- Speech recognition
- Some push notification sounds

```xml
    <!-- Application component declaration -->
    <application
      android:name=".MainApplication"
      android:label="@string/app_name"
      android:allowBackup="false"
      android:icon="@mipmap/ic_launcher">
```

**What does android:name mean?**
The `android:name=".MainApplication"` attribute tells Android which Application class to use. The `.` prefix means "same package as the manifest," so it resolves to `com.simpleapp.MainApplication`.

**What is @string/app_name?**
`@string/app_name` is a reference to a string resource. The `@` means "reference," `string` is the resource type, and `app_name` is the resource ID. This allows localization and centralized string management.

```xml
      <!-- Main Activity declaration -->
      <activity
        android:name=".MainActivity"
        android:exported="true"
        android:theme="@style/SplashScreenTheme">
```

**What does exported mean?**
`android:exported="true"` means this activity can be launched by other apps or the system. For the main/launcher activity, this must be `true` because the system needs to launch it when the user taps the app icon.

**Why do we need a theme?**
The `android:theme` attribute applies a visual style to the activity, including:
- Background color
- Splash screen behavior
- Status bar and navigation bar appearance
- Launch animation

```xml
        <!-- Intent filter for launcher -->
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
```

**What is an intent-filter?**
An intent filter declares what an activity (or service, receiver) can do. It specifies which "intents" (system messages) should trigger this component.

**What does MAIN mean?**
`android.intent.action.MAIN` indicates this is the main entry point of the application. There's no data associated with this intent; it's just "start the app."

**What does LAUNCHER mean?**
`android.intent.category.LAUNCHER` indicates this activity should appear in the app launcher (home screen). When the user taps your app icon, the system sends an intent with MAIN + LAUNCHER categories, which matches this activity.

---

## 8. iOS: AppDelegate.swift

`AppDelegate.swift` is the entry point for iOS applications. It manages the app's lifecycle and sets up the React Native bridge.

```swift
// AppDelegate.swift

// ============================================
// IMPORTS
// ============================================
import UIKit
import React
```

**What is UIKit?**
UIKit is Apple's iOS UI framework. It provides:
- Windows and views
- View controllers
- Touch handling
- App lifecycle management

**What is React?**
`React` is the Swift bridge to React Native's Objective-C runtime. It provides:
- `RCTBridge` - The bridge between Swift and React Native
- `RCTRootView` - The native view that hosts React Native
- `RCTBundleURLProvider` - Helper for finding the JS bundle

```swift
// ============================================
// @main: SwiftUI-style entry point
// ============================================
@main
```

**What does @main do?**
In modern Swift, `@main` is an attribute that indicates this class is the entry point for the application. Swift automatically calls `UIApplicationMain` and creates an instance of this class.

**Why is this different from Android?**
Android has a more complex entry mechanism:
- `AndroidManifest.xml` declares the application class
- The system creates the Application instance
- Then creates the Activity

iOS is simpler: `@main` + AppDelegate is the entry point.

```swift
// ============================================
// CLASS DECLARATION
// ============================================
class AppDelegate: UIResponder, UIApplicationDelegate {
```

**What is UIResponder?**
`UIResponder` is a base class for objects that respond to user events. It provides:
- Touch handling
- Motion events (shaking)
- Remote control events

**What is UIApplicationDelegate?**
`UIApplicationDelegate` is an interface for managing app lifecycle events. Methods include:
- `application(_:didFinishLaunchingWithOptions:)` - App started
- `applicationWillResignActive:` - App going to background
- `applicationDidBecomeActive:` - App returned to foreground
- `applicationWillTerminate:` - App being killed

```swift
  // Window reference (optional because iPad supports multiple windows)
  var window: UIWindow?
```

**What is window?**
`UIWindow` is the root container for all UI content. It manages the view hierarchy and sits above the screen. The `?` means it's optional because:
- On iPhone, there's typically one window
- On iPad, multiple windows are supported

```swift
  // ============================================
  // METHOD: application(_:didFinishLaunchingWithOptions:)
  // ============================================
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
```

**When is this called?**
This is called exactly once when the app finishes launching. It's the first opportunity to execute custom code after the app starts.

**What are launchOptions?**
`launchOptions` contains information about how the app was launched:
- `UIApplication.LaunchOptionsKey.url` - URL that opened the app
- `UIApplication.LaunchOptionsKey.sourceApplication` - App that opened this one
- `UIApplication.LaunchOptionsKey.annotation` - Custom data

**What does return Bool mean?**
Return `true` to indicate you've handled the launch, or `false` to let the system continue with default behavior. Always return `true` in React Native apps.

```swift
    // Create React Native bridge
    let bridge = RCTBridge(
      bundleURL: jsBundleURL(),
      launchOptions: launchOptions
    )!
```

**What is RCTBridge?**
`RCTBridge` is the Objective-C bridge that connects Swift/native code to React Native's JavaScript runtime. It:
- Loads the JavaScript bundle
- Manages the JavaScript runtime
- Handles communication between JS and native

**What is bundleURL?**
`bundleURL` is the file path (or remote URL) to the JavaScript bundle. For release builds, this is a local file. For dev builds, this is the Metro dev server.

**Why force unwrap (!)?**
The `!` force unwraps the optional `RCTBridge?` returned by the initializer. We know it will succeed in normal circumstances, so we force unwrap for simplicity.

```swift
    // Create the root React Native view
    let rootView = RCTRootView(
      bridge: bridge,
      moduleName: "SimpleApp",
      initialProperties: nil
    )
```

**What is RCTRootView?**
`RCTRootView` is the native UIView that hosts a React Native application. It's the iOS equivalent of Android's `ReactActivity` - the container that holds your React content.

**What is moduleName?**
`moduleName` must match the name registered with `AppRegistry.registerComponent()` in JavaScript. This is how iOS knows which component to render first.

**What are initialProperties?**
`initialProperties` is a dictionary of props to pass to your root component. If you set `initialProperties: ["userId": "123"]`, your `App` component could receive `props.userId`. `nil` means no initial props.

```swift
    // Create and configure the window
    window = UIWindow(frame: UIScreen.main.bounds)
    window?.rootViewController = UIViewController()
    window?.rootViewController?.view = rootView
    window?.makeKeyAndVisible()
```

**Why do we need a window?**
iOS requires a `UIWindow` as the root of all views. The window:
1. Holds the view hierarchy
2. Manages screen rotation
3. Coordinates with the system

**What is makeKeyAndVisible()?**
This makes the window the key window (receives touch events) and makes it visible. Until this is called, the screen is black.

```swift
    return true
  }
```

**Why return true?**
Returning `true` tells iOS "I've handled the launch successfully." Returning `false` would let iOS continue with its default launch behavior (which isn't what we want for React Native apps).

```swift
  // ============================================
  // METHOD: jsBundleURL()
  // ============================================
  private func jsBundleURL() -> URL? {
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
  }
}
```

**How does iOS know where to find JS?**
`RCTBundleURLProvider.sharedSettings()` is a React Native helper that determines the correct bundle URL based on:
- Build configuration (debug vs release)
- Whether a dev server is running
- The bundle root module name

**What does "index" mean?**
The `"index"` parameter tells it to look for the `index.js` (or `index.tsx`) entry point, matching what's in your project's root.

---

## 9. When Each Component is Called

Understanding the exact sequence of events when an app launches is crucial for debugging and optimization.

### Complete App Launch Timeline

```
================================================================================
APP LAUNCH TIMELINE
================================================================================

USER ACTION: Taps app icon
                |
                v
+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+
|     1     |     2     |     3     |     4     |     5     |     6     |
|  SYSTEM   |   NATIVE  |    JS     |   REACT   |  NATIVE   |    UI     |
|   START   |   INIT    |   BUNDLE  |   RENDER  |   VIEWS   | DISPLAYED |
+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+-----+

================================================================================
STEP 1: SYSTEM INITIALIZATION
================================================================================

ANDROID (Device Boot to App Launch):
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1.1 ActivityManagerService receives INTENT_LAUNCHER                         │
│     - User tapped app icon                                                  │
│     - System looks up app in PackageManager                                 │
│                                                                             │
│ 1.2 Create process (if not already running)                                │
│     - Fork zygote process                                                   │
│     - Initialize Dalvik/ART VM                                              │
│                                                                             │
│ 1.3 Create Application instance                                             │
│     - android.app.Application.onCreate()                                   │
│     - MainApplication.onCreate() runs HERE                                 │
│     - SoLoader.init() called                                                │
│     - New Architecture loaded if enabled                                   │
│                                                                             │
│ 1.4 Create Activity instance                                               │
│     - MainActivity constructor                                             │
│     - Activity.attach()                                                     │
└─────────────────────────────────────────────────────────────────────────────┘

iOS (App Launch):
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1.1 UIApplicationMain() called                                             │
│     - Entry point via @main attribute                                        │
│                                                                             │
│ 1.2 Create AppDelegate instance                                            │
│     - UIApplicationDelegate methods available                              │
│                                                                             │
│ 1.3 Info.plist read                                                        │
│     - Bundle identifier confirmed                                          │
│     - Capabilities loaded                                                   │
│     - URL schemes registered                                               │
│                                                                             │
│ 1.4 application(_:didFinishLaunchingWithOptions:) called                   │
│     - AppDelegate.didFinishLaunchingWithOptions() runs HERE                │
│     - Window created                                                        │
│     - RCTBridge created                                                     │
│     - RCTRootView created                                                   │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
STEP 2: NATIVE INITIALIZATION
================================================================================

ANDROID:
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.1 MainActivity.onCreate()                                                 │
│     - ReactActivity.onCreate() super call                                   │
│     - setContentView() NOT called (React Native handles this)              │
│                                                                             │
│ 2.2 MainActivity.createReactActivityDelegate()                            │
│     - DefaultReactActivityDelegate created                                 │
│     - Fabric mode determined                                               │
│                                                                             │
│ 2.3 ReactNativeHost created                                                │
│     - Packages registered via PackageList                                   │
│     - JS main module name: "index"                                        │
│     - Developer support: BuildConfig.DEBUG                                 │
└─────────────────────────────────────────────────────────────────────────────┘

iOS:
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.1 RCTBridge initialization                                                │
│     - JavaScriptCore or Hermes runtime created                             │
│     - Native module registry populated                                      │
│     - TurboModule system initialized                                       │
│                                                                             │
│ 2.2 RCTRootView initialization                                             │
│     - Module name verified: "SimpleApp"                                   │
│     - Initial properties set (nil)                                         │
│     - View hierarchy prepared                                              │
│                                                                             │
│ 2.3 Window made visible                                                    │
│     - window?.makeKeyAndVisible()                                          │
│     - Root view added to window                                            │
│     - Screen remains black until JS renders                               │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
STEP 3: JAVASCRIPT BUNDLE LOADING
================================================================================

3.1 JavaScript Thread Starts
┌─────────────────────────────────────────────────────────────────────────────┐
│ - Native code signals JS thread to start                                  │
│ - Bundle is loaded (local file or Metro server)                           │
│ - JavaScriptCore/Hermes engine executes code                               │
└─────────────────────────────────────────────────────────────────────────────┘

3.2 index.js Executes
┌─────────────────────────────────────────────────────────────────────────────┐
│ LINE 1: import { AppRegistry } from 'react-native';                         │
│         - AppRegistry module loaded from react_native package              │
│                                                                             │
│ LINE 2: import App from './App';                                           │
│         - App.tsx loaded                                                   │
│         - React imported                                                   │
│         - App component defined but NOT yet called                         │
│                                                                             │
│ LINE 3: import { name as appName } from './app.json';                      │
│         - app.json parsed                                                  │
│         - name = "SimpleApp" extracted                                     │
│                                                                             │
│ LINE 5: AppRegistry.registerComponent(appName, () => App);               │
│         - App registered as root component                                 │
│         - Native side notified                                             │
│         - Component stored in internal registry                            │
└─────────────────────────────────────────────────────────────────────────────┘

3.3 Bundle Loading Complete
┌─────────────────────────────────────────────────────────────────────────────┐
│ - Native receives "bundle loaded" signal                                   │
│ - React Native transitions from "loading" to "running"                    │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
STEP 4: REACT RENDERING
================================================================================

4.1 React Creates Element Tree
┌─────────────────────────────────────────────────────────────────────────────┐
│ React.createElement() calls for each JSX element:                         │
│                                                                             │
│ <SafeAreaView style={styles.container}>                                    │
│   → React.createElement(SafeAreaView, {style: ...})                        │
│                                                                             │
│   <Text>Count: {count}</Text>                                              │
│   → React.createElement(Text, null, "Count: ", count)                       │
│                                                                             │
│   <Button title="Increment" onPress={onPress} />                           │
│   → React.createElement(Button, {title:..., onPress:...})                  │
│                                                                             │
│ </SafeAreaView>                                                            │
└─────────────────────────────────────────────────────────────────────────────┘

4.2 React Reconciles with Native
┌─────────────────────────────────────────────────────────────────────────────┐
│ Virtual DOM (JavaScript)     →     Native Views (iOS/Android)            │
│                                                                             │
│ SafeAreaView                 →     UIView / android.view.View             │
│   └── Text                   →     UILabel / android.widget.TextView     │
│   └── Button                 →     UIButton / android.widget.Button       │
│                                                                             │
│ React calculates minimal diff to apply                                    │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
STEP 5: NATIVE VIEW CREATION
================================================================================

ANDROID:
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5.1 ReactRootView added to Activity                                        │
│     - setContentView(rootView) called internally                          │
│                                                                             │
│ 5.2 Native view hierarchy created                                         │
│     - SafeAreaView → AndroidViewGroup                                      │
│     - Text → TextView                                                     │
│     - Button → Button                                                     │
│                                                                             │
│ 5.3 Yoga layout calculated                                                │
│     - Flexbox layout engine                                                │
│     - Width/height positions computed                                     │
│                                                                             │
│ 5.4 Views attached to window                                              │
│     - Activity.onResume() called                                          │
│     - Window token obtained                                               │
└─────────────────────────────────────────────────────────────────────────────┘

iOS:
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5.1 RCTRootView.contentView available                                     │
│     - UIView hierarchy created                                            │
│     - SafeAreaView → UIVew                                                │
│     - Text → UILabel                                                      │
│     - Button → UIButton                                                   │
│                                                                             │
│ 5.2 Layout system runs                                                     │
│     - Auto Layout constraints resolved                                    │
│     - Frame dimensions calculated                                         │
│                                                                             │
│ 5.3 View becomes visible                                                  │
│     - UI layout complete                                                  │
│     - Screen transitions from black to content                            │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
STEP 6: UI DISPLAYED TO USER
================================================================================

┌─────────────────────────────────────────────────────────────────────────────┐
│                    USER SEES YOUR APP                                      │
│                                                                             │
│  SafeAreaView                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │                              Count: 0                               │   │
│  │                                                                     │   │
│  │                          [ Increment ]                             │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

================================================================================
SUBSEQUENT RENDER CYCLES (After User Interaction)
================================================================================

USER TAPS BUTTON:
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. Touch event detected                                                    │
│                                                                             │
│ 2. onPress callback invoked                                                │
│     - setCount(count + 1) called                                           │
│     - Current render cycle completes                                      │
│                                                                             │
│ 3. React schedules re-render                                              │
│     - Batch state updates                                                  │
│                                                                             │
│ 4. Re-render with new state                                                │
│     - App function called again                                           │
│     - count = 1 now                                                       │
│     - New element tree created                                            │
│                                                                             │
│ 5. Diff and reconcile                                                      │
│     - Only Text element changed                                            │
│     - Native text updated                                                 │
│                                                                             │
│ 6. UI updates                                                             │
│     - User sees "Count: 1"                                                │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Summary Table

| Step | Android | iOS | JavaScript |
|------|---------|-----|------------|
| 1 | Application.onCreate() | AppDelegate.didFinishLaunchingWithOptions() | - |
| 2 | MainActivity.onCreate() | Window + RCTRootView created | - |
| 3 | ReactNativeHost created | RCTBridge initialized | index.js executed |
| 4 | - | - | AppRegistry.registerComponent() |
| 5 | React Native initialized | React Native initialized | React renders |
| 6 | Native views created | Native views created | Element tree created |
| 7 | UI displayed | UI displayed | - |

---

## 10. Common Patterns Explained

### How Navigation Works

React Native doesn't include navigation by default; you need a library like React Navigation. Here's how it fits together:

```tsx
// Installation: npm install @react-navigation/native @react-navigation/native-stack

// NavigationContainer wraps your entire app
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
```

**How it works:**
1. `NavigationContainer` maintains the navigation state
2. `createNativeStackNavigator` creates a navigator with native transitions
3. `Stack.Screen` registers screens with the navigator
4. Navigation actions (like `navigation.navigate('Profile')`) update the state
5. The native stack is updated to show/hide screens

### How to Handle User Input

```tsx
import { TextInput, TouchableOpacity, Alert } from 'react-native';

const LoginScreen = () => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleSubmit = () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    // Submit logic here
  };

  return (
    <View>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity onPress={handleSubmit}>
        <Text>Login</Text>
      </TouchableOpacity>
    </View>
  );
};
```

**Key components:**
- `TextInput` - For text entry with keyboard handling
- `TouchableOpacity` / `TouchableHighlight` / `Pressable` - For buttons
- `Alert.alert()` - For showing alerts/modals
- `onChangeText` - Called on every keystroke (unlike web's `onChange`)

### How to Make Network Requests

React Native includes the Fetch API by default:

```tsx
import { useEffect, useState } from 'react';

const DataScreen = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('https://api.example.com/data');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Empty dependency array = run once on mount

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Error: {error}</Text>;
  
  return <Text>Data: {JSON.stringify(data)}</Text>;
};
```

**Key patterns:**
- `useEffect` with empty `[]` = run once on component mount
- `useState` for storing data and loading state
- `try/catch` for error handling
- `await fetch()` for async requests

### How to Store Data Locally

**AsyncStorage** (simple key-value):

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save data
const saveData = async () => {
  await AsyncStorage.setItem('userToken', 'abc123');
};

// Load data
const loadData = async () => {
  const token = await AsyncStorage.getItem('userToken');
  console.log(token); // 'abc123'
};

// Remove data
const removeData = async () => {
  await AsyncStorage.removeItem('userToken');
};
```

**MMKV** (fast key-value, New Architecture compatible):

```tsx
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'app-storage' });

// Save
storage.set('userToken', 'abc123');
storage.set('count', 42);

// Load
const token = storage.getString('userToken');
const count = storage.getNumber('count');

// Delete
storage.delete('userToken');
```

**Summary of storage options:**

| Storage | Use Case | Performance | Size Limit |
|---------|----------|-------------|------------|
| AsyncStorage | Simple key-value, cross-platform | Slower | ~6MB |
| MMKV | Fast key-value, high-frequency reads/writes | Very fast | Unlimited |
| react-native-sqlite-storage | Structured data, SQL queries | Fast | Unlimited |
| @react-native-async-storage/realm | Complex objects, offline-first | Fast | Unlimited |

---

## Conclusion

This walkthrough covered the complete anatomy of a React Native application:

1. **Entry point (`index.js`)**: Registers the app with React Native
2. **Root component (`App.tsx`)**: Defines the UI using React components
3. **Configuration (`app.json`)**: Provides metadata to both JS and native code
4. **Android integration (`MainActivity.kt`, `MainApplication.kt`)**: Connects React Native to Android
5. **iOS integration (`AppDelegate.swift`)**: Connects React Native to iOS
6. **App manifest (`AndroidManifest.xml`)**: Declares Android permissions and components

Understanding how these pieces work together will help you:
- Debug issues more effectively
- Integrate native modules confidently
- Optimize app performance
- Build more complex applications

As you build larger apps, you'll add more files and directories (screens, components, services, hooks), but the fundamental structure remains the same. The JavaScript side handles UI and logic, while native code provides the platform-specific runtime that makes it all work.

---

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Navigation Documentation](https://reactnavigation.org/docs/getting-started)
- [React Native Architecture](REACT_NATIVE_ARCHITECTURE.md)
- [Android Development Guide](../android/ANDROID_FUNDAMENTALS.md)
- [iOS Development Guide](../ios/IOS.md)
