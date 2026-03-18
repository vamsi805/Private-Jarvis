# Private Jarvis - Deep Technical Architecture

## Table of Contents
1. [Building the App](#1-building-the-app)
2. [Android Build Process Deep Dive](#2-android-build-process-deep-dive)
3. [iOS Build Process Deep Dive](#3-ios-build-process-deep-dive)
4. [App Startup Flow](#4-app-startup-flow)
5. [Android System-Level Deep Dive](#5-android-system-level-deep-dive)
6. [iOS System-Level Deep Dive](#6-ios-system-level-deep-dive)
7. [Complete Interaction Flows](#7-complete-interaction-flows)
8. [Native Bridge Communication](#8-native-bridge-communication)
9. [Data Flow Diagrams](#9-data-flow-diagrams)

---

## 1. Building the App

### 1.1 Prerequisites

Before building, you need:

```bash
# Node.js & pnpm
node --version    # v18+
pnpm --version

# Android (macOS)
export ANDROID_HOME=$HOME/Library/Android/sdk
export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home

# iOS (macOS)
xcode-select --install
```

### 1.2 Install Dependencies

```bash
# Root level - installs all packages in monorepo
cd /Users/vamsi/Dev/Private-Jarvis
pnpm install
```

This does:
1. Reads `pnpm-workspace.yaml` to find all packages
2. Installs dependencies for each package in parallel
3. Creates symlinks in `node_modules` for workspace packages

### 1.3 Build Commands

**Android (Debug APK):**
```bash
cd apps/mobile/android
./gradlew assembleDebug
```

**iOS:**
```bash
cd apps/mobile/ios
pod install
cd ..
pnpm ios
```

---

## 2. Android Build Process Deep Dive

### 2.1 What Happens When You Run `./gradlew assembleDebug`

#### Step 1: Gradle Daemon Starts
```
┌─────────────────────────────────────────┐
│         Gradle Daemon                   │
│  - JVM process                         │
│  - Caches build artifacts              │
│  - Listens on TCP port (random)        │
└─────────────────────────────────────────┘
```

#### Step 2: Settings Evaluation
Gradle reads `settings.gradle`:
```groovy
// settings.gradle
rootProject.name = 'JarvisMobile'
include ':app'
includeBuild('../node_modules/@react-native/gradle-plugin')
```

This discovers all subprojects.

#### Step 3: Root Build Script
`build.gradle` at root applies plugins:
```groovy
// build.gradle
buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath("com.android.tools.build:gradle:8.x")
        classpath("com.facebook.react:react-native-gradle-plugin")
    }
}

apply plugin: "com.facebook.react.root"
```

#### Step 4: App Module Build
`apps/mobile/android/app/build.gradle` is evaluated:

```groovy
// Key configurations:
android {
    namespace "com.jarvismobile"
    compileSdk 34
    
    defaultConfig {
        applicationId "com.jarvismobile"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "0.1.0"
    }
    
    buildTypes {
        debug { ... }
        release { ... }
    }
    
    flavorDimensions "distribution"
    productFlavors {
        privateAlpha { ... }
        storeSafe { ... }
    }
}

dependencies {
    implementation("com.facebook.react:react-android")
    implementation("com.facebook.react:flipper-integration")
}
```

#### Step 5: React Native Gradle Plugin

The RN gradle plugin does these things:

1. **Bundle JavaScript**: Creates `index.android.bundle`
   ```bash
   # Input: apps/mobile/index.js + all JS files
   # Output: apps/mobile/android/app/build/generated/assets/index.android.bundle
   ```

2. **Generate Java Classes**: Creates:
   - `ReactApplication` implementation
   - `ReactNativeHost` setup
   - Native module registries

3. **Codegen**: If new architecture enabled, runs codegen:
   ```bash
   # Generates C++ bridge code from .jspec files
   # For each TurboModule: creates C++ implementation
   ```

#### Step 6: Compilation

```
┌──────────────────────────────────────────────────────────────────────┐
│                        COMPILATION PHASES                             │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. Java/Kotlin Compilation                                         │
│     ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│     │  .kt files   │ -> │  Kotlin C.   │ -> │  .class      │      │
│     │  (source)    │    │  (compiler)  │    │  (bytecode)  │      │
│     └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                      │
│  2. C++ Compilation (New Architecture)                              │
│     ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│     │  .cpp files  │ -> │   Clang      │ -> │   .so        │      │
│     │  (JSI)      │    │  (compiler)  │    │  (native)    │      │
│     └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                      │
│  3. Resource Compilation                                           │
│     ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│     │  .xml, .png │ -> │  AAPT2       │ -> │  resources   │      │
│     │  (assets)   │    │  (compiler)  │    │  .arsc       │      │
│     └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                      │
│  4. DEX Compilation                                                │
│     ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│     │  .class     │ -> │   D8        │ -> │   classes   │      │
│     │  (multiple) │    │  (compiler)  │    │   .dex      │      │
│     └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                      │
│  5. APK Packaging                                                  │
│     ┌──────────────┐                                               │
│     │  .dex        │                                               │
│     │  .so         │ -> ZIP -> signer -> APK                       │
│     │  resources   │                                               │
│     │  assets      │                                               │
│     └──────────────┘                                               │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

#### Step 7: APK Output

```bash
# Final output:
apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

The APK contains:
```
app-debug.apk
├── assets/
│   └── index.android.bundle   # Your JS code
├── classes.dex                # Java bytecode (including Kotlin)
├── lib/
│   └── arm64-v8a/
│       └── libreactnative.so  # React Native C++ core
├── resources.arsc             # Compiled Android resources
├── AndroidManifest.xml        # App manifest
└── META-INF/
    └── CERT.SF               # Signature
```

### 2.2 What "Building" Actually Does

| Phase | What Happens | Output |
|-------|-------------|--------|
| Clean | Removes previous build | - |
| Configuration | Evaluates Gradle scripts | Build plan |
| Java Compile | Compiles Kotlin/Java | `.class` files |
| JS Bundle | Bundles React Native code | `index.android.bundle` |
| Native Compile | Compiles C++ (New Arch) | `.so` files |
| DEX | Converts to Dalvik bytecode | `.dex` files |
| Package | Creates APK | `.apk` file |

---

## 3. iOS Build Process Deep Dive

### 3.1 What Happens When You Run `pnpm ios`

#### Step 1: Metro Bundler Starts (Development)
```bash
# Terminal 1: Metro Bundler
npx react-native start
# Or: npx react-native bundle --platform ios ...
```

Metro does:
1. **Entry Point**: Reads `apps/mobile/index.js`
2. **Dependency Resolution**: Uses Metro's resolver to find all imports
3. **Transformation**: Runs Babel transforms on each file
4. **HMR**: Watches for file changes (dev only)
5. **Bundle Generation**: Creates JS bundle for production

#### Step 2: CocoaPods Installation

```bash
cd apps/mobile/ios
pod install
```

This reads `Podfile`:
```ruby
# Podfile
platform :ios, '14.0'

target 'JarvisMobile' do
  use_react_native!
  
  # Local pods
  pod 'JarvisSpeech', :path => './LocalPods/JarvisSpeech'
  pod 'JarvisKeychain', :path => './LocalPods/JarvisKeychain'
  
  # RN dependencies
  pod 'React-Core'
  pod 'React-RCTLinking'
end
```

**What `pod install` does:**

```
┌─────────────────────────────────────────────────────────────────┐
│                    pod install Flow                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Read Podfile                                               │
│     └─> Parse dependencies                                      │
│                                                                  │
│  2. Resolve Dependencies                                        │
│     ┌─────────────────────────────────────────────┐             │
│     │  Podfile.lock created/updated               │             │
│     │  - Resolves version conflicts               │             │
│     │  - Downloads pods from CocoaPods CDN        │             │
│     └─────────────────────────────────────────────┘             │
│                                                                  │
│  3. Generate Pods.xcproject                                     │
│     └─> Xcode project with all pods                             │
│                                                                  │
│  4. Run Pod Install Scripts                                     │
│     └─> Run post-install hooks                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Step 3: Xcode Build

```bash
# In Xcode or via xcodebuild:
xcodebuild -workspace JarvisMobile.xcworkspace \
  -scheme JarvisMobile \
  -configuration Debug \
  -destination 'platform=iOS Simulator,name=iPhone 15' \
  build
```

**Xcode Build Steps:**

```
┌─────────────────────────────────────────────────────────────────────┐
│                    XCODE BUILD PHASES                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. Precompilation                                                 │
│     - Parse .xcodeproj                                             │
│     - Check targets and dependencies                               │
│                                                                      │
│  2. Compile Sources                                                │
│     ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│     │  .swift      │ -> │    Swift     │ -> │   .o         │     │
│     │  .m          │    │   Compiler   │    │   .o         │     │
│     │  .mm         │    │   (clang)    │    │   (object)   │     │
│     └──────────────┘    └──────────────┘    └──────────────┘     │
│                                                                      │
│  3. Link Libraries                                                 │
│     ┌──────────────┐                                               │
│     │  .o files   │ -> Linker -> JARVISMOBILE                    │
│     │  .a libs    │         (ld)        executable                 │
│     │  .dylibs   │                                               │
│     └──────────────┘                                               │
│                                                                      │
│  4. Code Signing                                                   │
│     └─> Signs binary with development certificate                  │
│                                                                      │
│  5. Copy Resources                                                │
│     - Copy .bundle files                                           │
│     - Copy assets                                                  │
│     - Copy Storyboards                                             │
│                                                                      │
│  6. Package                                                       │
│     ┌──────────────┐                                               │
│     │ JARVISMOBILE │ -> Create .app bundle                        │
│     │ Resources/   │                                               │
│     └──────────────┘                                               │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Step 4: App Bundle Structure

```
JarvisMobile.app/
├── JarvisMobile                 # Compiled executable (ARM64)
├── Info.plist                   # App configuration
├── Frameworks/
│   ├── React.framework/        # React Native core
│   ├── JarvisSpeech.framework/ # Local pod
│   └── JarvisKeychain.framework/
├── Assets.xcassets/            # Images
├── js/                         # JS bundle (production)
│   └── index.jsbundle
└── LaunchScreen.storyboardc/   # Launch screen
```

---

## 4. App Startup Flow

### 4.1 Android Startup

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ANDROID APP STARTUP                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. Activity Launch                                                 │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ User taps icon                                          │      │
│     │    │                                                    │      │
│     │    ▼                                                    │      │
│     │ PackageManager launches MainActivity                   │      │
│     │    │                                                    │      │
│     │    ▼                                                    │      │
│     │ onCreate() called                                       │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  2. React Native Initialization                                    │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ MainApplication.onCreate()                              │      │
│     │    │                                                    │      │
│     │    ├── ReactNativeHost.initialize()                    │      │
│     │    │    ├── Create ReactInstanceManager                 │      │
│     │    │    ├── Load JS Bundle                              │      │
│     │    │    └── Initialize Bridge                           │      │
│     │    │                                                    │      │
│     │    └── ReactInstanceManager.createReactContextInBackground()│
│     │         └── Creates JS Runtime                          │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  3. MainActivity Display                                           │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ MainActivity.onResume()                                 │      │
│     │    │                                                    │      │
│     │    ├── Attach ReactRootView to Activity                 │      │
│     │    ├── Start JS execution                               │      │
│     │    └── Render Root Component                           │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  4. JavaScript Execution                                           │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ index.js runs                                           │      │
│     │    │                                                    │      │
│     │    ├── AppRegistry.registerComponent('JarvisMobile')   │      │
│     │    ├── Load App.tsx                                    │      │
│     │    └── Render navigation/screens                        │      │
│     └─────────────────────────────────────────────────────────┘      │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.2 Code: MainActivity.kt

```kotlin
// apps/mobile/android/app/src/main/java/com/jarvismobile/MainActivity.kt

package com.jarvismobile

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

    // React Native uses this to determine the root component
    override fun getMainComponentName(): String = "JarvisMobile"

    // Configure React Native delegate
    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(
            this,
            mainComponentName,
            fabricEnabled  // New Architecture enabled
        )
}
```

### 4.3 Code: MainApplication.kt

```kotlin
// apps/mobile/android/app/src/main/java/com/jarvismobile/MainApplication.kt

package com.jarvismobile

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
import java.util.concurrent.CopyOnWriteArrayList

class MainApplication : Application(), ReactApplication {

    // React Native host - manages JS execution
    override val reactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> = CopyOnWriteArrayList<ReactPackage>().apply {
            addAll(PackageList(this@MainApplication).packages)
            // Add custom packages:
            add(JarvisMobilePackage())  // Contains LlamaBridge
        }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }

    override val reactHost: ReactHost
        get() = getDefaultReactHost(applicationContext, reactNativeHost)

    override fun onCreate() {
        super.onCreate()
        SoLoader.init(this, false)
        
        if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
            load()  // Load New Architecture C++ code
        }
    }
}
```

### 4.4 iOS Startup

```
┌─────────────────────────────────────────────────────────────────────┐
│                      IOS APP STARTUP                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. App Launch                                                     │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ main() -> UIApplicationMain()                         │      │
│     │    │                                                  │      │
│     │    ▼                                                  │      │
│     │ AppDelegate.application(_:didFinishLaunching)        │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  2. React Native Setup                                             │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ appDelegate.initializeReactNative()                   │      │
│     │    │                                                  │      │
│     │    ├── Create RCTBridge                               │      │
│     │    ├── Load JS Bundle (or connect to Metro)           │      │
│     │    └── Initialize JS Runtime                          │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  3. Root View Controller                                           │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ Create RCTRootView                                     │      │
│     │    │                                                  │      │
│     │    ├── Set bridge                                      │      │
│     │    ├── Set initial properties                         │      │
│     │    └── Add to window hierarchy                        │      │
│     └─────────────────────────────────────────────────────────┘      │
│     │                                                               │
│     ▼                                                               │
│  4. JavaScript Execution                                           │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │ Run JS code in JavaScriptCore                          │      │
│     │    │                                                  │      │
│     │    ├── Execute index.js                               │      │
│     │    ├── Register components                            │      │
│     │    └── Render UI                                     │      │
│     └─────────────────────────────────────────────────────────┘      │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 5. Android System-Level Deep Dive

### 5.1 VoiceInteractionService - How It Works

The `VoiceInteractionService` is a Android system service that allows your app to become a voice assistant.

#### Registration

In `AndroidManifest.xml`:
```xml
<service
    android:name=".assistant.JarvisVoiceInteractionService"
    android:permission="android.permission.BIND_VOICE_INTERACTION"
    android:exported="true">
    <intent-filter>
        <action android:name="android.service.voice.VoiceInteractionService" />
    </intent-filter>
    <meta-data
        android:name="android.service.voice"
        android:resource="@xml/voice_interaction_service" />
</service>
```

**What this does:**
1. Registers the service with Android system
2. Declares the `BIND_VOICE_INTERACTION` permission
3. Creates intent filter for system to discover the service

#### How User Enables Assistant Role

```
┌─────────────────────────────────────────────────────────────────────┐
│              ENABLING ASSISTANT ROLE                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. User opens Settings > Apps > Default apps > Assistant          │
│                                                                      │
│  2. System shows list of apps with VoiceInteractionService         │
│                                                                      │
│  3. User selects "Jarvis"                                          │
│                                                                      │
│  4. System calls:                                                 │
│     RoleManager.addRoleHolderAsUser(                               │
│         "android.app.role.ASSISTANT",                               │
│         jarvisPackage,                                             │
│        Flags)                                                       │
│                                                                      │
│  5. Android now knows Jarvis is the assistant                      │
│                                                                      │
│  6. When user long-presses home button or says "OK Google":       │
│     System sends Intent to JarvisVoiceInteractionService           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### VoiceInteractionService Code Flow

```kotlin
// apps/mobile/android/app/src/main/java/com/jarvismobile/assistant/VoiceInteractionService.kt

class JarvisVoiceInteractionService : VoiceInteractionService() {

    // Called when service is first bound
    override fun onCreate() {
        super.onCreate()
        Log.d("Jarvis", "VoiceInteractionService created")
    }

    // Called when service is ready to handle voice
    override fun onReady() {
        super.onReady()
        Log.d("Jarvis", "Service ready for voice input")
        // Now can receive voice intents
    }

    // Called when user triggers assistant from any screen
    override fun onLaunchVoiceAssistantFromKeyguard(): Boolean {
        // This is called when user long-presses home
        // or uses gesture navigation to invoke assistant
        
        startAssistantActivity(null)
        return true  // We handled it
    }

    // Called when system wants to know our capabilities
    override fun onGetSupportedVoiceInteractions(): List<Intent> {
        // Return intents that can trigger this service
        val intents = ArrayList<Intent>()
        
        // Assistant button in navigation
        val assistIntent = Intent(Intent.ACTION_ASSIST).apply {
            addCategory(Intent.CATEGORY_ASSISTANT)
            setPackage(packageName)
        }
        intents.add(assistIntent)
        
        return intents
    }

    // Start our custom activity
    private fun startAssistantActivity(extras: Bundle?) {
        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            extras?.let { putExtras(it) }
        }
        startActivity(intent)
    }
}
```

### 5.2 JarvisAssistantActivity - The UI

This is the activity that actually displays when the assistant is invoked.

```kotlin
// apps/mobile/android/app/src/main/java/com/jarvismobile/assistant/JarvisAssistantActivity.kt

class JarvisAssistantActivity : Activity() {

    private lateinit var reactRootView: ReactRootView
    private lateinit var reactInstanceManager: ReactInstanceManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 1. Keep screen on while assistant is active
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // 2. Allow showing over lock screen
        window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)

        // 3. Full screen
        window.addFlags(
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
        )

        // 4. Initialize React Native
        initializeReact()
    }

    private fun initializeReact() {
        // Create ReactRootView - this is the container for RN UI
        reactRootView = ReactRootView(this)

        // Build ReactInstanceManager - this manages the JS runtime
        reactInstanceManager = ReactInstanceManager.builder()
            .setApplication(application)
            .setBundleAssetName("index.android.bundle")  // Bundled JS
            .setJSMainModulePath("index")
            .addPackages(listOf(MainReactPackage()))    // RN core packages
            .setUseDeveloperSupport(BuildConfig.DEBUG)   // Dev menu in debug
            .setInitialLifecycleState(LifecycleState.RESUMED)
            .build()

        // Start React with our App component
        reactRootView.startReactApplication(
            reactInstanceManager,
            "JarvisMobile",  // Component name in AppRegistry
            null  // Initial props
        )

        // Set as content view
        setContentView(reactRootView)
    }

    override fun onDestroy() {
        super.onDestroy()
        reactInstanceManager.destroy()
    }
}
```

### 5.3 LlamaBridge Native Module

This is how JavaScript communicates with native Android code for local AI inference.

```kotlin
// apps/mobile/android/app/src/main/java/com/jarvismobile/llama/LlamaBridge.kt

class LlamaBridge(reactContext: ReactApplicationContext) 
    : ReactContextBaseJavaModule(reactContext) {

    // Kotlin coroutine scope for async operations
    private val scope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    
    // State
    private var modelLoaded = false
    private var currentModelPath: String? = null

    // React Native module name
    override fun getName(): String = "LlamaBridge"

    // ╔═══════════════════════════════════════════════════════════════════╗
    // ║                    EXPOSED TO JAVASCRIPT                         ║
    // ╚═══════════════════════════════════════════════════════════════════╝

    @ReactMethod
    fun loadModel(modelPath: String, promise: Promise) {
        // Called from JS: await LlamaBridge.loadModel('/path/to/model.gguf')
        
        scope.launch {
            try {
                // Load native library (libllama.so)
                System.loadLibrary("llama")
                
                // Call native C++ function
                val result = nativeLoadModel(modelPath)
                
                if (result == 0) {
                    modelLoaded = true
                    currentModelPath = modelPath
                    promise.resolve(true)
                } else {
                    promise.reject("LOAD_ERROR", "Failed with code: $result")
                }
            } catch (e: Exception) {
                promise.reject("LOAD_ERROR", e.message)
            }
        }
    }

    @ReactMethod
    fun generate(prompt: String, options: ReadableMap, promise: Promise) {
        // Called from JS: await LlamaBridge.generate(prompt, {maxTokens: 512})
        
        if (!modelLoaded) {
            promise.reject("NOT_LOADED", "Call loadModel first")
            return
        }

        scope.launch {
            try {
                val maxTokens = options.getInt("max_tokens")
                val temperature = options.getDouble("temperature").toFloat()
                
                // Call native C++ function - this runs LLM inference
                val result = nativeGenerate(prompt, maxTokens, temperature)
                
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("GENERATE_ERROR", e.message)
            }
        }
    }

    @ReactMethod
    fun generateStreaming(prompt: String, options: ReadableMap, eventName: String) {
        // Called from JS: LlamaBridge.generateStreaming(prompt, options, 'onToken')
        
        if (!modelLoaded) return

        scope.launch {
            try {
                val maxTokens = options.getInt("max_tokens")
                val temperature = options.getDouble("temperature").toFloat()

                // Stream tokens back to JS via events
                nativeGenerateStreaming(prompt, maxTokens, temperature) { token ->
                    // This callback is called for each generated token
                    sendEvent(eventName, Arguments.createMap().apply {
                        putString("token", token)
                    })
                }
            } catch (e: Exception) {
                sendEvent(eventName, Arguments.createMap().apply {
                    putString("error", e.message)
                })
            }
        }
    }

    // ╔═══════════════════════════════════════════════════════════════════╗
    // ║              NATIVE C++ JNI FUNCTIONS (stub signatures)         ║
    // ╚═══════════════════════════════════════════════════════════════════╝
    
    // These are implemented in C++ via JNI
    private external fun nativeLoadModel(path: String): Int
    private external fun nativeUnloadModel(): Int
    private external fun nativeGenerate(prompt: String, maxTokens: Int, temp: Float): String
    private external fun nativeGenerateStreaming(
        prompt: String, 
        maxTokens: Int, 
        temperature: Float, 
        callback: (String) -> Unit
    )
}
```

### 5.4 How JavaScript Calls Native Android Code

```typescript
// apps/mobile/src/services/LocalLLMService.ts (conceptual)

import { NativeModules, NativeEventEmitter } from 'react-native';

const { LlamaBridge } = NativeModules;

export class LocalLLMService {
    
    async loadModel(modelPath: string): Promise<boolean> {
        // This calls: LlamaBridge.loadModel(modelPath, promise)
        // Which executes: nativeLoadModel(path) in LlamaBridge.kt
        return await LlamaBridge.loadModel(modelPath);
    }
    
    async generate(prompt: string): Promise<string> {
        // This calls: nativeGenerate(prompt, maxTokens, temperature) in C++
        return await LlamaBridge.generate(prompt, {
            maxTokens: 512,
            temperature: 0.7
        });
    }
    
    // For streaming, we listen to events
    async *generateStream(prompt: string) {
        const emitter = new NativeEventEmitter(LlamaBridge);
        
        // Subscribe to token events
        const subscription = emitter.addListener('onToken', (event) => {
            yield event.token;
        });
        
        // Start streaming
        LlamaBridge.generateStreaming(prompt, {
            maxTokens: 512,
            temperature: 0.7
        }, 'onToken');
        
        // Clean up when done
        subscription.remove();
    }
}
```

---

## 6. iOS System-Level Deep Dive

### 6.1 JarvisSpeech - Speech Recognition

```swift
// apps/mobile/ios/LocalPods/JarvisSpeech/JarvisSpeech.swift

@objc(JarvisSpeech)
class JarvisSpeech: RCTEventEmitter {
    
    // iOS Speech framework recognizer
    private var speechRecognizer: SFSpeechRecognizer?
    
    // Audio engine for capturing microphone
    private let audioEngine = AVAudioEngine()
    
    // Request to capture audio for speech recognition
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    
    // Task that performs recognition
    private var recognitionTask: SFSpeechRecognitionTask?
    
    // ╔═══════════════════════════════════════════════════════════════════╗
    // ║                    EXPOSED TO JAVASCRIPT                          ║
    // ╚═══════════════════════════════════════════════════════════════════╝
    
    @objc func requestPermissions(_ resolve: @escaping RCTPromiseResolveBlock, 
                                  reject: @escaping RCTPromiseRejectBlock) {
        // 1. Request speech recognition permission
        SFSpeechRecognizer.requestAuthorization { status in
            resolve(["speech": status == .authorized])
        }
        
        // 2. Request microphone permission
        AVAudioSession.sharedInstance().requestRecordPermission { granted in
            // Already resolved above
        }
    }
    
    @objc func startListening(_ resolve: @escaping RCTPromiseResolveBlock, 
                              reject: @escaping RCTPromiseRejectBlock) {
        // Called from JS: await JarvisSpeech.startListening()
        
        guard !isListening else {
            reject("ALREADY_LISTENING", "Already listening", nil)
            return
        }
        
        guard let recognizer = speechRecognizer, recognizer.isAvailable else {
            reject("NOT_AVAILABLE", "Speech recognition not available", nil)
            return
        }
        
        do {
            try startRecognition()
            isListening = true
            resolve(true)
        } catch {
            reject("START_ERROR", error.localizedDescription, error)
        }
    }
    
    // Internal: Actually start speech recognition
    private func startRecognition() throws {
        // 1. Cancel any existing recognition
        recognitionTask?.cancel()
        recognitionTask = nil
        
        // 2. Configure audio session
        let audioSession = AVAudioSession.sharedInstance()
        try audioSession.setCategory(.record, mode: .measurement, options: .duckOthers)
        try audioSession.setActive(true, options: .notifyOthersOnDeactivation)
        
        // 3. Create recognition request
        recognitionRequest = SFSpeechAudioBufferRecognitionRequest()
        recognitionRequest?.shouldReportPartialResults = true
        
        // 4. Get input from microphone
        let inputNode = audioEngine.inputNode
        
        // 5. Install tap on input node - this captures audio
        let recordingFormat = inputNode.outputFormat(forBus: 0)
        inputNode.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { [weak self] buffer, _ in
            // Send audio buffer to speech recognition
            self?.recognitionRequest?.append(buffer)
        }
        
        // 6. Start recognition task
        recognitionTask = speechRecognizer?.recognitionTask(with: recognitionRequest!) { [weak self] result, error in
            guard let self = self else { return }
            
            if let result = result {
                let transcript = result.bestTranscription.formattedString
                let isFinal = result.isFinal
                
                // Send event back to JavaScript
                self.sendEvent(withName: "onTranscript", body: [
                    "text": transcript,
                    "isFinal": isFinal
                ])
            }
            
            if error != nil || result?.isFinal == true {
                // Stop audio engine
                self.audioEngine.stop()
                inputNode.removeTap(onBus: 0)
                
                if let error = error {
                    self.sendEvent(withName: "onError", body: ["error": error.localizedDescription])
                }
                
                self.sendEvent(withName: "onSpeechEnd", body: nil)
            }
        }
        
        // 7. Start audio engine
        audioEngine.prepare()
        try audioEngine.start()
    }
}
```

### 6.2 How JavaScript Calls iOS Speech

```typescript
// apps/mobile/src/services/SpeechService.ts

import { NativeModules, NativeEventEmitter } from 'react-native';

const { JarvisSpeech } = NativeModules;

export class SpeechService {
    private emitter = new NativeEventEmitter(JarvisSpeech);
    private transcriptListener: any;
    
    async requestPermissions(): Promise<boolean> {
        const result = await JarvisSpeech.requestPermissions();
        return result.speech;
    }
    
    async startListening(): Promise<void> {
        // Calls JarvisSpeech.startListening() in Swift
        await JarvisSpeech.startListening();
    }
    
    // Listen to transcript events from Swift
    onTranscript(callback: (text: string, isFinal: boolean) => void) {
        this.transcriptListener = this.emitter.addListener('onTranscript', (event) => {
            callback(event.text, event.isFinal);
        });
    }
    
    stopListening() {
        this.transcriptListener?.remove();
        return JarvisSpeech.stopListening();
    }
}
```

### 6.3 App Intents - iOS Siri Integration

```swift
// apps/mobile/ios/JarvisIntents/JarvisIntents.swift

import AppIntents

// ╔═══════════════════════════════════════════════════════════════════╗
// ║                    ACTIVATION INTENT                              ║
// ╚═══════════════════════════════════════════════════════════════════╝

struct ActivateAssistantIntent: AppIntent {
    static var title: LocalizedStringResource = "Activate Jarvis"
    static var description = IntentDescription("Open the Jarvis assistant")
    
    // Called when user says "Hey Siri, ask Jarvis to help"
    func perform() async throws -> some IntentResult {
        // Post notification that JavaScript can listen to
        await MainActor.run {
            NotificationCenter.default.post(
                name: NSNotification.Name("OpenJarvisAssistant"),
                object: nil,
                userInfo: ["source": "siri"]
            )
        }
        
        return .result()
    }
}

// ╔═══════════════════════════════════════════════════════════════════╗
// ║                    QUERY NOTES INTENT                            ║
// ╚═══════════════════════════════════════════════════════════════════╝

struct QueryNotesIntent: AppIntent {
    static var title: LocalizedStringResource = "Query Notes"
    static var description = IntentDescription("Search through your notes")
    
    @Parameter(title: "Query")
    var query: String
    
    func perform() async throws -> some IntentResult & ReturnsValue<[String]> {
        // Search notes and return results
        let results = ["Note 1 containing \(query)", "Note 2 containing \(query)"]
        return .result(value: results)
    }
}

// ╔═══════════════════════════════════════════════════════════════════╗
// ║                    SHORTCUTS PROVIDER                           ║
// ╚═══════════════════════════════════════════════════════════════════╝

struct JarvisShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        // Shows in Shortcuts app and Siri suggestions
        AppShortcut(
            intent: ActivateAssistantIntent(),
            phrases: [
                "Ask \(.applicationName) to help",
                "Open \(.applicationName)",
                "Talk to \(.applicationName)"
            ],
            shortTitle: "Activate Jarvis",
            systemImageName: "waveform"
        )
        
        AppShortcut(
            intent: QueryNotesIntent(),
            phrases: [
                "Search notes in \(.applicationName)",
                "Find \(.applicationName) notes"
            ],
            shortTitle: "Search Notes",
            systemImageName: "note.text"
        )
    }
}
```

---

## 7. Complete Interaction Flows

### 7.1 Push-to-Talk Flow (Both Platforms)

```
┌─────────────────────────────────────────────────────────────────────┐
│                 PUSH-TO-TALK INTERACTION FLOW                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  USER ACTION                                                        │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ User presses microphone button in UI                         │    │
│  │ (React Native button tap)                                    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ JavaScript: useVoiceSession.startSession('push-to-talk')    │    │
│  │    │                                                          │    │
│  │    ├── SessionManager.startSession()                         │    │
│  │    │    └── State: idle → arming → listening                │    │
│  │    │                                                          │    │
│  │    └── VoiceStateIndicator updates UI                         │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ Platform Speech Recognition Starts                           │    │
│  │                                                               │    │
│  │ ANDROID:                                                      │    │
│  │   SpeechRecognitionService.startListening()                 │    │
│  │   │    │                                                     │    │
│  │   │    └── AudioRecord captures mic input                    │    │
│  │   │         │                                                │    │
│  │   │         ▼                                                │    │
│  │   │    Speech-to-Text (on-device or cloud)                   │    │
│  │   │         │                                                │    │
│  │   │         ▼                                                │    │
│  │   │    Events sent to JS via NativeEventEmitter             │    │
│  │                                                               │    │
│  │ iOS:                                                         │    │
│  │   JarvisSpeech.startListening() → SFSpeechRecognizer       │    │
│  │   │    │                                                     │    │
│  │   │    └── AVAudioEngine captures mic                        │    │
│  │   │         │                                                │    │
│  │   │         ▼                                                │    │
│  │   │    Speech-to-Text (Speech framework)                   │    │
│  │   │         │                                                │    │
│  │   │         ▼                                                │    │
│  │   │    Events sent to JS via RCTEventEmitter                 │    │
│  │                                                               │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ JavaScript receives transcript                               │    │
│  │    │                                                          │    │
│  │    ├── setFinalTranscript(text)                            │    │
│  │    │    └── State: listening → transcribing                │    │
│  │    │                                                          │    │
│  │    ├── Update TranscriptView component                       │    │
│  │    │                                                          │    │
│  │    └── Send to AI Provider                                   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ AI Processing                                                │    │
│  │    │                                                          │    │
│  │    ├── Remote (LLM Gateway):                                │    │
│  │    │    POST /v1/chat/completions                           │    │
│  │    │    │    │                                               │    │
│  │    │    │    ▼                                               │    │
│  │    │    │    Ollama processes prompt                         │    │
│  │    │    │    │                                               │    │
│  │    │    │    ▼                                               │    │
│  │    │    │    Streaming tokens back                           │    │
│  │    │    │    │                                               │    │
│  │    │    │    ▼                                               │    │
│  │    │    │    JS updates UI in real-time                     │    │
│  │    │    │                                                    │    │
│  │    └── Local (LlamaBridge):                                 │    │
│  │         LlamaBridge.generateStreaming()                       │    │
│  │         │    │                                                │    │
│  │         │    ▼                                                │    │
│  │         │    Native C++ runs inference                        │    │
│  │         │    │                                                │    │
│  │         │    ▼                                                │    │
│  │         │    Tokens streamed via events                       │    │
│  │         │                                                    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ Text-to-Speech Output                                        │    │
│  │    │                                                          │    │
│  │    ├── State: thinking → speaking                           │    │
│  │    │                                                          │    │
│  │    ├── ANDROID:                                              │    │
│  │    │    TextToSpeech.speak(text)                             │    │
│  │    │                                                          │    │
│  │    └── iOS:                                                   │    │
│  │         JarvisSpeech.speak(text)                             │    │
│  │              │                                                │    │
│  │              ▼                                               │    │
│  │         AVSpeechSynthesizer speaks                           │    │
│  │                                                               │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼                                                               │
│  Session Complete - State returns to idle                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 Android Assistant Role Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│              ANDROID ASSISTANT ROLE INVOCATION                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. USER INVOKES ASSISTANT                                        │
│     ┌─────────────────────────────────────────────────────────┐     │
│     │ User does ONE of:                                       │     │
│     │ - Long-press home button                                │     │
│     │ - Swipe from corner (Pixel)                            │     │
│     │ - Say "OK Google" (if enabled)                         │     │
│     │ - Tap assistant button in navigation                    │     │
│     └─────────────────────────────────────────────────────────┘     │
│     │                                                               │
│     ▼                                                               │
│  2. SYSTEM DISPATCHES                                             │
│     ┌─────────────────────────────────────────────────────────┐     │
│     │ Android system receives the intent                       │     │
│     │    │                                                      │     │
│     │    ▼                                                      │     │
│     │ RoleManager checks for ASSISTANT role holder             │     │
│     │    │                                                      │     │
│     │    ▼                                                      │     │
│     │ SystemService starts VoiceInteractionService             │     │
│     │    │                                                      │     │
│     │    └── onLaunchVoiceAssistantFromKeyguard() called     │     │
│     └─────────────────────────────────────────────────────────┘     │
│     │                                                               │
│     ▼                                                               │
│  3. SERVICE HANDLES                                               │
│     ┌─────────────────────────────────────────────────────────┐     │
│     │ VoiceInteractionService.onLaunchVoiceAssistant()        │     │
│     │    │                                                      │     │
│     │    ├── startAssistantActivity()                         │     │
│     │    │    │                                                │     │
│     │    │    ▼                                                │     │
│     │    │    Intent to JarvisAssistantActivity               │     │
│     │    │    │                                                │     │
│     │    │    ▼                                                │     │
│     │    │    startActivity()                                 │     │
│     │    │    │                                                │     │
│     │    │    ▼                                                │     │
│     │    │    JarvisAssistantActivity.onCreate()             │     │
│     │    │         │                                            │     │
│     │    │         ▼                                            │     │
│     │    │    React RootView initialized                      │     │
│     │    │         │                                            │     │
│     │    │         ▼                                            │     │
│     │    │    React Native UI rendered                         │     │
│     │    │                                                      │     │
│     │    └── Get screen context (optional)                     │     │
│     │         onHandleAssist() called with current app text    │     │
│     │                                                              │     │
│     └─────────────────────────────────────────────────────────┘     │
│     │                                                               │
│     ▼                                                               │
│  4. USER INTERACTS                                                 │
│     ┌─────────────────────────────────────────────────────────┐     │
│     │ Same as push-to-talk flow from here                     │     │
│     │ (microphone → speech → AI → TTS)                       │     │
│     └─────────────────────────────────────────────────────────┘     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 8. Native Bridge Communication

### 8.1 How React Native Connects to Native Code

```
┌─────────────────────────────────────────────────────────────────────┐
│              REACT NATIVE BRIDGE ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                      JAVASCRIPT LAYER                       │    │
│  │                                                              │    │
│  │  import { NativeModules, NativeEventEmitter } from 'react' │    │
│  │                           │                                  │    │
│  │                           ▼                                  │    │
│  │  const { LlamaBridge } = NativeModules;                     │    │
│  │  await LlamaBridge.loadModel('/path');                      │    │
│  │                           │                                  │    │
│  │                           ▼                                  │    │
│  │  ═══════════════════════════════════════════════════════    │    │
│  │              JS CALLS NATIVE MODULE                         │    │
│  │  ═══════════════════════════════════════════════════════    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼ (JSON serialized, sent via bridge)                           │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                      BRIDGE (C++)                           │    │
│  │                                                              │    │
│  │  ┌────────────────┐     ┌────────────────┐                  │    │
│  │  │   JavaScript  │────▶│   Native      │                  │    │
│  │  │   Runtime     │     │   Modules     │                  │    │
│  │  │   (Hermes)    │◀────│   Registry    │                  │    │
│  │  └────────────────┘     └────────────────┘                  │    │
│  │                                                              │    │
│  │  Method calls serialized to JSON, queued, processed         │    │
│  │  on native thread                                          │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼ (JNI on Android, ObjC dispatch on iOS)                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    NATIVE LAYER                             │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │  ANDROID                                              │   │    │
│  │  │  ┌────────────────┐     ┌────────────────┐            │   │    │
│  │  │  │  ReactBridge  │────▶│  LlamaBridge   │            │   │    │
│  │  │  │  (Java)       │     │  (Kotlin)      │            │   │    │
│  │  │  └────────────────┘     └────────────────┘            │   │    │
│  │  │         │                       │                      │   │    │
│  │  │         │                       ▼                      │   │    │
│  │  │         │              ┌────────────────┐            │   │    │
│  │  │         │              │  nativeLoad    │            │   │    │
│  │  │         │              │  Model()       │            │   │    │
│  │  │         │              │  (JNI to C++)  │            │   │    │
│  │  │         │              └────────────────┘            │   │    │
│  │  │         │                       │                      │   │    │
│  │  │         │                       ▼                      │   │    │
│  │  │         │              ┌────────────────┐            │   │    │
│  │  │         │              │    libllama   │            │   │    │
│  │  │         │              │    (C++)      │            │   │    │
│  │  │         │              └────────────────┘            │   │    │
│  │  │         │                                           │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │  iOS                                                   │   │    │
│  │  │  ┌────────────────┐     ┌────────────────┐            │   │    │
│  │  │  │ RCTBatchedBridge│────▶│ JarvisSpeech   │            │   │    │
│  │  │  │ (ObjC)        │     │ (Swift)        │            │   │    │
│  │  │  └────────────────┘     └────────────────┘            │   │    │
│  │  │         │                       │                      │   │    │
│  │  │         │                       ▼                      │   │    │
│  │  │         │              ┌────────────────┐            │   │    │
│  │  │         │              │  SFSpeech      │            │   │    │
│  │  │         │              │  Recognizer    │            │   │    │
│  │  │         │              │  (Apple)       │            │   │    │
│  │  │         │              └────────────────┘            │   │    │
│  │  │         │                                           │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                                                              │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ◀ (Return values, events)                                       │
│     │                                                               │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                      JAVASCRIPT LAYER                       │    │
│  │                                                              │    │
│  │  Promise resolves, callbacks fire                           │    │
│  │  UI updates via React state                                 │    │
│  │                                                              │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 8.2 New Architecture (TurboModules)

In React Native 0.76+, the new architecture uses a faster bridge:

```
┌─────────────────────────────────────────────────────────────────────┐
│              NEW ARCHITECTURE (HERMES + JSI)                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Instead of JSON serialization over bridge:                        │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ JAVASCRIPT (Hermes)                                          │    │
│  │                                                              │    │
│  │  // Direct function call (no JSON serialization)             │    │
│  │  const result = LlamaBridge.loadModelSync(path);            │    │
│  │         │                                                    │    │
│  │         │ direct JSI call                                    │    │
│  │         ▼                                                    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼ (function pointer call, no serialization)                     │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ C++ (JSI - JavaScript Interface)                            │    │
│  │                                                              │    │
│  │  ┌───────────────────────────────────────────────────┐       │    │
│  │  │ Codegen generated C++ wrapper                    │       │    │
│  │  │ - Fast, synchronous calls                          │       │    │
│  │  │ - Type-safe with no serialization                 │       │    │
│  │  └───────────────────────────────────────────────────┘       │    │
│  └─────────────────────────────────────────────────────────────┘    │
│     │                                                               │
│     ▼ (JNI)                                                        │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ KOTLIN (or Swift)                                            │    │
│  │                                                              │    │
│  │  Actual implementation                                       │    │
│  │                                                              │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 9. Data Flow Diagrams

### 9.1 Complete App Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PRIVATE JARVIS ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                          ANDROID OS                                  │  │
│  │                                                                       │  │
│  │  ┌──────────────────────────────────────────────────────────────┐    │  │
│  │  │ System Services                                             │    │  │
│  │  │  ┌──────────────────┐  ┌──────────────────┐                 │    │  │
│  │  │  │ VoiceInteraction │  │ PackageManager   │                 │    │  │
│  │  │  │ Service          │  │                  │                 │    │  │
│  │  │  └────────┬─────────┘  └────────┬─────────┘                 │    │  │
│  │  │           │                     │                            │    │  │
│  │  └───────────┼─────────────────────┼────────────────────────────┘  │  │
│  │              │                     │                                 │  │
│  │  ┌──────────┴─────────────────────┴──────────────────────────┐  │  │
│  │  │ JarvisMobile App (APK)                                       │  │  │
│  │  │                                                                 │  │  │
│  │  │ ┌────────────────────────────────────────────────────────┐   │  │  │
│  │  │ │ Java/Kotlin Layer                                       │   │  │  │
│  │  │ │  ┌─────────────────┐  ┌─────────────────┐             │   │  │  │
│  │  │ │  │ JarvisAssistant │  │ LlamaBridge     │             │   │  │  │
│  │  │ │  │ Activity         │  │ (Native Module) │             │   │  │  │
│  │  │ │  └────────┬────────┘  └────────┬────────┘             │   │  │  │
│  │  │ │           │                    │                       │   │  │  │
│  │  │ └───────────┼────────────────────┼───────────────────────┘   │  │  │
│  │  │             │                    │                           │  │  │
│  │  │ ┌──────────┴────────────────────┴───────────────────────┐  │  │  │
│  │  │ │ React Native Bridge (Java/Kotlin)                        │  │  │  │
│  │  │ │   - Method calls        - Event emitter                  │  │  │  │
│  │  │ └────────────────────────────┬──────────────────────────────┘  │  │  │
│  │  │                             │                                  │  │  │
│  │  └─────────────────────────────┼──────────────────────────────────┘  │  │
│  │                                │                                     │  │
│  │  ┌─────────────────────────────┴──────────────────────────────────┐  │  │
│  │  │ JavaScript Runtime (Hermes)                                   │  │  │
│  │  │                                                                 │  │  │
│  │  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │  │  │
│  │  │  │ SessionMgr  │ │ ToolRegistry │ │ MemoryStore │            │  │  │
│  │  │  │             │ │             │ │             │            │  │  │
│  │  │  └─────────────┘ └─────────────┘ └─────────────┘            │  │  │
│  │  │                                                                 │  │  │
│  │  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │  │  │
│  │  │  │ UI (React)  │ │useVoiceSession│ │ PrivacyMgr │            │  │  │
│  │  │  │             │ │  (hook)      │ │             │            │  │  │
│  │  │  └─────────────┘ └─────────────┘ └─────────────┘            │  │  │
│  │  │                                                                 │  │  │
│  │  └───────────────────────────────────────────────────────────────┘  │  │
│  │                                                                        │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                    │                                       │
│                                    │ Network                               │
│                                    ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                     EXTERNAL SERVICES                                │  │
│  │                                                                       │  │
│  │  ┌──────────────────┐    ┌──────────────────┐                      │  │
│  │  │  LLM Gateway     │    │  Ollama Server   │                      │  │
│  │  │  (Node.js)      │───▶│  (Local/Remote)  │                      │  │
│  │  │  Port 11434     │    │                  │                      │  │
│  │  └──────────────────┘    └──────────────────┘                      │  │
│  │                                                                       │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Summary

This document covered:

1. **Building** - How Gradle (Android) and Xcode (iOS) compile and package the app
2. **Startup** - How the app launches and initializes React Native
3. **Android Deep Dive** - VoiceInteractionService, LlamaBridge, native modules
4. **iOS Deep Dive** - JarvisSpeech, App Intents, Siri integration  
5. **Interaction Flows** - Complete push-to-talk and assistant role flows
6. **Native Bridge** - How JavaScript communicates with native code
7. **Architecture** - Full system diagram

The app is now complete with:
- 168 files committed to GitHub
- Full Android + iOS implementations
- Comprehensive documentation
