# Android Native Development: A Comprehensive Guide

Welcome to Android native development! This guide is for developers who understand Android basics and want to deeply understand how native Android development actually works under the hood. We'll explore the build system, core components, and the fundamental concepts that make Android apps run.

If you've worked with web technologies, native Android development is fundamentally different because your code runs directly on the Linux-based Android operating system, not inside a browser engine. You're writing Java or Kotlin that communicates directly with the Android framework, giving you complete control over every aspect of the device.

---

## Table of Contents

1. [Native vs Web vs Cross-Platform Development](#1-native-vs-web-vs-cross-platform-development)
2. [Android Build System Deep Dive](#2-android-build-system-deep-dive)
3. [Android Application Class](#3-android-application-class)
4. [MainActivity Deep Dive](#4-mainactivity-deep-dive)
5. [Views and Layouts](#5-views-and-layouts)
6. [LayoutInflater](#6-layoutinflater)
7. [Intents Deep Dive](#7-intents-deep-dive)
8. [Services Deep Dive](#8-services-deep-dive)
9. [BroadcastReceiver Deep Dive](#9-broadcastreceiver-deep-dive)
10. [Android Resources System](#10-android-resources-system)
11. [Permissions System](#11-permissions-system)

---

## 1. Native vs Web vs Cross-Platform Development

### What is Native Android Development?

Native Android development means building apps specifically for Android using the official tools and languages approved by Google. Your code is written in Java or Kotlin, compiled, and runs directly on the Android Runtime (ART) without any intermediate layers.

When you write native Android code, you're talking directly to the Android framework APIs. These APIs are what Google provides to interact with the operating system - things like drawing on screen, accessing the camera, storing data, and responding to user input.

The compilation process transforms your human-readable code into DEX (Dalvik Executable) bytecode:

```
Your Code (Java/Kotlin)
        ↓
    Compiler (javac/kotlinc)
        ↓
    .class bytecode
        ↓
    dx tool (dex.bat/dex)
        ↓
    DEX bytecode (.dex file)
        ↓
    APK Package (with resources, manifest, etc.)
```

This DEX bytecode is what the Android Runtime understands. Each DEX file contains bytecode instructions for the Dalvik virtual machine (older) or is compiled ahead-of-time to native machine code (modern ART).

### WebView Apps (Hybrid Apps)

A WebView is essentially an embedded browser inside your Android app. You create an Android app that contains a WebView component, and inside that component, you load your web application (HTML, CSS, JavaScript).

```
┌─────────────────────────────────┐
│     Android App Shell           │
│  ┌───────────────────────────┐  │
│  │      WebView Component    │  │
│  │  ┌─────────────────────┐  │  │
│  │  │  Your Web App       │  │  │
│  │  │  (HTML/CSS/JS)      │  │  │
│  │  └─────────────────────┘  │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

**File**: `MainActivity.java`
```java
public class MainActivity extends AppCompatActivity {
    
    private WebView webView;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        webView = findViewById(R.id.webview);
        webView.getSettings().setJavaScriptEnabled(true);
        
        // Load your web app
        webView.loadUrl("https://myapp.example.com");
    }
}
```

**File**: `activity_main.xml`
```xml
<?xml version="1.0" encoding="utf-8"?>
<WebView xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/webview"
    android:layout_width="match_parent"
    android:layout_height="match_parent" />
```

The problem with WebView apps is performance and access. Your JavaScript runs inside a web engine that sits on top of Android, not directly on Android. You also have limited access to device capabilities unless you add special bridges. If you need camera access, GPS, or Bluetooth from JavaScript inside a WebView, you need to create JavaScript interfaces that bridge to native Android code.

### React Native and the Bridge Concept

React Native (and similar frameworks like Flutter's approach) takes a different path. Instead of running in a WebView, your JavaScript code communicates with native components through a "bridge."

```
┌─────────────────────────────────┐
│     Android Native Layer       │
│  ┌───────────────────────────┐  │
│  │   Native UI Components    │  │
│  │   (TextView, Button, etc) │  │
│  └───────────────────────────┘  │
│            ↑↓ Bridge            │
│  ┌───────────────────────────┐  │
│  │   JavaScript Engine       │  │
│  │   (Your React Code)       │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

When you write in React Native:
```javascript
// This JavaScript code creates actual Android native views
import { Text, Button, View } from 'react-native';

function MyScreen() {
  return (
    <View>
      <Text>Hello, Android!</Text>
      <Button title="Click Me" onPress={() => {}} />
    </View>
  );
}
```

React Native doesn't create HTML elements inside a WebView. Instead, the JavaScript engine sends messages across the bridge to tell Android "create a TextView with this content" and "create a Button with this listener." Android creates actual native UI components that the user sees.

The bridge introduces overhead because every interaction requires communication between JavaScript and native code. A button tap in React Native involves: JavaScript receiving the event → bridge message → native code handling it → bridge response → JavaScript updating state. For simple UI this is imperceptible, but for complex animations or frequent updates, this overhead can cause jank.

### Native Gives Maximum Control and Performance

Native Android development provides the most direct access to device capabilities and the best performance because:

1. **No Bridge Overhead**: Your code calls Android APIs directly without message passing between languages
2. **Full Platform Access**: You can use every Android feature the day it's released, without waiting for framework support
3. **Optimal Performance**: Graphics-intensive apps (games, animations) run at full speed because you're using OpenGL or Vulkan directly
4. **Smaller App Size**: No JavaScript engine or bridge library to bundle
5. **Predictable Behavior**: You're using the actual Android platform APIs, not abstractions that might behave differently

The tradeoff is that you need to write platform-specific code. If you want your app on both Android and iOS, you maintain two separate codebases. This is where cross-platform frameworks attempt to provide value by letting you write once and deploy everywhere.

---

## 2. Android Build System Deep Dive

### Gradle: The Build System

Android uses Gradle as its build system. Gradle is an automation tool that handles everything from compiling your code to packaging your app into an installable APK. Unlike simpler build tools, Gradle uses a domain-specific language (DSL) that allows you to define custom build logic.

When you build your app, Gradle reads configuration files, downloads dependencies, compiles source code, processes resources, and produces the final APK. It also caches build artifacts to speed up subsequent builds.

### Understanding .gradle vs build.gradle

You might encounter two types of Gradle files in an Android project:

**`build.gradle`** (project-level or module-level): These are actual Gradle build scripts written in Groovy or Kotlin DSL that define how to build your project.

**`*.gradle`** (typically `settings.gradle`): These are also Gradle scripts but the naming convention differs.

In a typical Android project, you'll see:

```
myapp/
├── build.gradle              # Project-level (applies to all modules)
├── settings.gradle          # Defines which modules are included
├── app/
│   ├── build.gradle          # Module-level (app module specific)
│   └── src/main/
│       ├── java/
│       │   └── com/example/myapp/
│       │       └── MainActivity.kt
│       └── res/
│           └── layout/
│               └── activity_main.xml
└── gradle.properties         # Build configuration properties
```

**File**: `settings.gradle`
```groovy
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "MyApp"
include ':app'
```

This file tells Gradle where to find plugins and dependencies. The `include ':app'` adds your `app` module to the build.

**File**: `build.gradle` (project-level)
```groovy
// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    id 'com.android.application' version '8.2.0' apply false
    id 'org.jetbrains.kotlin.android' version '1.9.20' apply false
}
```

This applies Android and Kotlin plugins to the project. These plugins provide tasks like `assembleDebug` and `compileDebugKotlin`.

**File**: `app/build.gradle`
```groovy
plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    namespace 'com.example.myapp'
    compileSdk 34

    defaultConfig {
        applicationId "com.example.myapp"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0"
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        debug {
            applicationIdSuffix ".debug"
            debuggable true
        }
    }
    
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
    
    kotlinOptions {
        jvmTarget = '17'
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
}
```

This module-level build script configures compilation settings, build types, and dependencies.

### Dependencies and Repositories

The `dependencies` block tells Gradle what external libraries your app needs. When you run a build, Gradle downloads these libraries from repositories (like Maven Central or Google's Maven repository) and includes them in your app.

```groovy
dependencies {
    // Library from Google's Maven repository
    implementation 'androidx.core:core-ktx:1.12.0'
    
    // Library from Maven Central
    implementation 'com.google.code.gson:gson:2.10.1'
    
    // A file you downloaded locally (placed in app/libs/)
    implementation files('libs/my-custom-library.jar')
}
```

Repositories are where Gradle searches for dependencies:
- `google()` - Google's Maven repository (contains AndroidX libraries)
- `mavenCentral()` - Maven Central (contains most open-source Java/Kotlin libraries)
- `maven { url 'https://jitpack.io' }` - JitPack (GitHub releases as Maven packages)

### How an APK is Built Step by Step

When you run `./gradlew assembleDebug` or click the Run button in Android Studio, Gradle performs these steps:

**Step 1: Clean**
Gradle removes any previous build outputs to ensure a fresh build.

**Step 2: Process Manifest**
Gradle merges all `AndroidManifest.xml` files from your app and dependencies into a single manifest used for compilation.

**Step 3: Compile Resources**
Android resources (XML layouts, strings, images, etc.) are compiled into a binary format. The `aapt2` tool processes these and generates `R.java` (or `R.kt`) containing resource IDs.

**Step 4: Compile Kotlin/Java**
The Kotlin compiler (`kotlinc`) or Java compiler (`javac`) compiles your source files into `.class` bytecode files.

**Step 5: Convert to DEX**
The `d8` tool (modern) or `dx` tool (legacy) converts `.class` bytecode into DEX (Dalvik Executable) bytecode that Android Runtime can execute.

**Step 6: Package APK**
The `apkbuilder` combines DEX files, compiled resources, and the manifest into an unsigned APK.

**Step 7: Sign APK**
If debug builds, Gradle signs with a debug key. For release, Gradle uses your uploaded signing key (or prompts for one).

**Step 8: Zipalign**
The `zipalign` tool optimizes the APK for faster loading on Android devices.

### Debug vs Release Builds

Android build types control how your app is built:

**Debug Build**:
```groovy
debug {
    debuggable true              // Can attach debugger
    applicationIdSuffix ".debug" // App ID becomes com.example.myapp.debug
    debuggable true              // Symbols included
    minifyEnabled false          // No code shrinking
}
```

**Release Build**:
```groovy
release {
    debuggable false             // No debugger attachment
    minifyEnabled true           // Remove unused code (ProGuard/R8)
    shrinkResources true         // Remove unused resources
    proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    // Signing configuration would be added here
}
```

When you run from Android Studio, it builds a debug APK with debugging symbols. When you upload to the Play Store, you build a release APK with ProGuard/R8 code shrinking enabled.

---

## 3. Android Application Class

### Application Class = App Entry Point

Every Android app has an Application class that serves as the entry point for your application. It's the first class that gets instantiated when your process starts, before any Activity or Service.

When Android starts your app, it creates a single instance of your Application class. This instance lives for the entire lifetime of your app's process. All other components (Activities, Services) run within this same process and share the same Application instance.

### When is the Application Class Created?

The Application instance is created in these scenarios:

1. **First component launch**: When the user taps your app icon and Android needs to start one of your components (usually an Activity)
2. **Service start**: When a Service in your app starts for the first time
3. **BroadcastReceiver execution**: When a BroadcastReceiver in your app receives a broadcast
4. **ContentProvider access**: When another app accesses a ContentProvider your app exposes

Android doesn't create an Application instance just because the user installed your app. It only creates the instance when a component actually needs to run.

### What Goes in the Application Class?

You use the Application class for:

1. **Global state**: Storing data that should be shared across all components
2. **Initialization**: Setting up libraries, databases, or services at app startup
3. **App-wide listeners**: Registering broadcast receivers that should always be active
4. **Custom crash handling**: Setting up crash reporting

### Code Example with onCreate()

**File**: `MyApplication.kt`
```kotlin
package com.example.myapp

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context

class MyApplication : Application() {
    
    // Static reference to the application instance
    // Useful when you need context from non-Activity classes
    companion object {
        lateinit var instance: MyApplication
            private set
    }
    
    // User's authentication state
    var isLoggedIn: Boolean = false
        private set
    
    var userId: String? = null
        private set
    
    override fun onCreate() {
        super.onCreate()
        
        // Store instance for easy access
        instance = this
        
        // Initialize crash reporting
        initializeCrashReporting()
        
        // Set up notification channels (required for Android 8.0+)
        createNotificationChannels()
        
        // Initialize analytics
        initializeAnalytics()
    }
    
    private fun initializeCrashReporting() {
        // Example: Initialize a crash reporting library
        // CrashReporter.init(this)
    }
    
    private fun createNotificationChannels() {
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        
        // Channel for important messages
        val importantChannel = NotificationChannel(
            "important_channel",
            "Important Messages",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Notifications for important messages and alerts"
            enableVibration(true)
        }
        
        // Channel for background work
        val backgroundChannel = NotificationChannel(
            "background_channel",
            "Background Work",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "Notifications for background tasks like downloads"
        }
        
        notificationManager.createNotificationChannels(listOf(importantChannel, backgroundChannel))
    }
    
    private fun initializeAnalytics() {
        // Example: Initialize analytics
        // Analytics.init(this)
    }
    
    fun login(userId: String) {
        this.userId = userId
        this.isLoggedIn = true
    }
    
    fun logout() {
        this.userId = null
        this.isLoggedIn = false
    }
}
```

**File**: `AndroidManifest.xml`
```xml
<application
    android:name=".MyApplication"
    android:icon="@mipmap/ic_launcher"
    android:label="@string/app_name"
    android:theme="@style/AppTheme">
    
    <activity
        android:name=".MainActivity"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
    </activity>
    
</application>
```

The key is `android:name=".MyApplication"` in the `<application>` tag. This tells Android to use your custom Application class instead of the default one. If you omit this, Android uses the default `Application` class which does nothing special.

### Accessing the Application Instance

From any Android component, you can access your Application class:

```kotlin
// From an Activity
val app = applicationContext as MyApplication
app.login("user123")

// From a Service
val app = applicationContext as MyApplication
val userId = app.userId

// From a BroadcastReceiver
val app = context.applicationContext as MyApplication
app.isLoggedIn
```

---

## 4. MainActivity Deep Dive

### What extends Activity Means

When you create an Activity, you're creating a single screen with a user interface. The `Activity` class is a base class from the Android framework that provides the infrastructure for displaying UI and handling user interactions.

```kotlin
class MainActivity : AppCompatActivity() {
    // Your activity code
}
```

`AppCompatActivity` is a subclass of `Activity` that provides backward compatibility features. When you extend `AppCompatActivity`, you get modern UI features (like Material Design components) even when running on older Android versions. Always use `AppCompatActivity` instead of the raw `Activity` class.

### The onCreate() Method

`onCreate()` is called when your Activity is first created. This is where you initialize everything your Activity needs:

```kotlin
class MainActivity : AppCompatActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        // 1. Call parent's onCreate - required first line
        super.onCreate(savedInstanceState)
        
        // 2. Set which layout file defines your UI
        setContentView(R.layout.activity_main)
        
        // 3. Find views from the layout
        val titleText = findViewById<TextView>(R.id.title_text)
        val submitButton = findViewById<Button>(R.id.submit_button)
        
        // 4. Set up click listeners
        submitButton.setOnClickListener {
            val inputText = findViewById<EditText>(R.id.user_input).text.toString()
            handleSubmit(inputText)
        }
    }
}
```

The `savedInstanceState` parameter is a Bundle containing the Activity's previous state (if any). When the Activity was destroyed and recreated (like after a configuration change or process death), this Bundle contains the data you saved in `onSaveInstanceState()`.

### setContentView() - Showing UI

`setContentView()` connects your Activity to an XML layout file. This is where you specify what the user sees:

```kotlin
setContentView(R.layout.activity_main)
```

`R.layout.activity_main` is a resource ID that references the file `res/layout/activity_main.xml`. Android compiles all XML layouts into binary format during the build process, and this ID lets you reference them at runtime.

### Activity Lifecycle with Code

The Activity lifecycle consists of callback methods that Android calls at specific moments. Understanding these is critical because they tell you when to initialize resources, save state, and clean up.

**File**: `LifecycleDemoActivity.kt`
```kotlin
class LifecycleDemoActivity : AppCompatActivity() {
    
    val TAG = "LifecycleDemo"
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_lifecycle_demo)
        Log.d(TAG, "onCreate called")
    }
    
    override fun onStart() {
        super.onStart()
        Log.d(TAG, "onStart called - Activity becoming visible")
    }
    
    override fun onResume() {
        super.onResume()
        Log.d(TAG, "onResume called - Activity ready for interaction")
    }
    
    override fun onPause() {
        super.onPause()
        Log.d(TAG, "onPause called - Activity losing focus")
    }
    
    override fun onStop() {
        super.onStop()
        Log.d(TAG, "onStop called - Activity no longer visible")
    }
    
    override fun onRestart() {
        super.onRestart()
        Log.d(TAG, "onRestart called - Activity returning from stopped state")
    }
    
    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "onDestroy called - Activity being destroyed")
    }
    
    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        // Save state that will be restored in onCreate
        outState.putString("user_name", "John")
        outState.putInt("score", 100)
        Log.d(TAG, "State saved")
    }
    
    override fun onRestoreInstanceState(savedInstanceState: Bundle) {
        super.onRestoreInstanceState(savedInstanceState)
        // Alternative to checking in onCreate
        val userName = savedInstanceState.getString("user_name")
        val score = savedInstanceState.getInt("score")
        Log.d(TAG, "State restored: $userName, $score")
    }
}
```

**Lifecycle Flow Diagram**:

```
[Activity Created]
    onCreate()
    onStart()
    onResume()
         │
         │ ← App is running and visible
         │
    [User switches to another app]
         │
         onPause()
         onStop()
         │
         │ ← App is in background
         │
    ┌────┴──────────────────┐
    │                       │
[User returns]       [App process killed]
    │                       │
    onRestart()             onCreate()
    onStart()               (recreate with
    onResume()             savedInstanceState)
    │                       │
    └──────→ [continue] ←───┘
```

**What to do in each lifecycle method**:

| Method | When Called | Typical Actions |
|--------|-------------|-----------------|
| `onCreate()` | First creation | Initialize UI, set up listeners, restore state |
| `onStart()` | Becoming visible | Start animations, register receivers |
| `onResume()` | Ready to interact | Acquire exclusive resources (camera, GPS) |
| `onPause()` | Losing focus | Pause animations, release exclusive resources |
| `onStop()` | No longer visible | Stop network requests, save data |
| `onDestroy()` | Being destroyed | Clean up resources, unregister listeners |

---

## 5. Views and Layouts

### View = UI Element

In Android, a `View` is the basic building block for all UI components. Everything you see on screen - buttons, text, images, input fields - is a View. The `View` class is the superclass for all UI components in Android.

Common Views you'll use:
- `TextView` - Displays text
- `Button` - Clickable button
- `EditText` - Text input field
- `ImageView` - Displays images
- `CheckBox` - Checkbox control
- `RadioButton` - Radio button control
- `ProgressBar` - Shows progress indicator

### ViewGroup = Container

A `ViewGroup` is a special View that can contain other Views (including other ViewGroups). ViewGroups are containers that control how child Views are positioned and sized.

Common ViewGroups:
- `LinearLayout` - Arranges children in a single row or column
- `RelativeLayout` - Positions children relative to each other or the parent
- `ConstraintLayout` - Positions children using constraints
- `FrameLayout` - Stack of children, only one visible at a time
- `RecyclerView` - Scrollable list of items

### Layouts Explained

**LinearLayout**: Arranges children sequentially in either horizontal or vertical direction.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">
    
    <TextView
        android:id="@+id/title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Welcome"
        android:textSize="24sp"/>
    
    <EditText
        android:id="@+id/input"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:hint="Enter your name"/>
    
    <Button
        android:id="@+id/submit"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Submit"/>
    
</LinearLayout>
```

**RelativeLayout**: Positions children relative to the parent or other children.

```xml
<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:padding="16dp">
    
    <!-- Centered in parent -->
    <TextView
        android:id="@+id/title"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_centerHorizontal="true"
        android:text="My Title"/>
    
    <!-- Below the title, aligned to parent's start -->
    <EditText
        android:id="@+id/input"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_below="@id/title"
        android:layout_alignParentStart="true"
        android:hint="Enter text"/>
    
    <!-- To the right of input, below title -->
    <Button
        android:id="@+id/submit"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_toEndOf="@id/input"
        android:layout_below="@id/title"
        android:text="Go"/>
    
</RelativeLayout>
```

**ConstraintLayout**: The most flexible layout, positioning children using constraints (connections to parent, other views, or guidelines).

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:padding="16dp">
    
    <TextView
        android:id="@+id/title"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Enter Details"
        android:textSize="24sp"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_marginTop="24dp"/>
    
    <com.google.android.material.textfield.TextInputLayout
        android:id="@+id/nameLayout"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        app:layout_constraintTop_toBottomOf="@id/title"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_marginTop="32dp">
        
        <com.google.android.material.textfield.TextInputEditText
            android:id="@+id/nameInput"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:hint="Full Name"/>
        
    </com.google.android.material.textfield.TextInputLayout>
    
    <com.google.android.material.textfield.TextInputLayout
        android:id="@+id/emailLayout"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        app:layout_constraintTop_toBottomOf="@id/nameLayout"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_marginTop="16dp">
        
        <com.google.android.material.textfield.TextInputEditText
            android:id="@+id/emailInput"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:hint="Email Address"/>
        
    </com.google.android.material.textfield.TextInputLayout>
    
    <Button
        android:id="@+id/submitButton"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:text="Submit"
        app:layout_constraintTop_toBottomOf="@id/emailLayout"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_marginTop="32dp"/>
    
</androidx.constraintlayout.widget.ConstraintLayout>
```

### XML Layouts vs Programmatic Layouts

You can create UI in two ways:

**XML Layouts** (recommended):
```xml
<!-- res/layout/activity_main.xml -->
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical">
    
    <TextView
        android:id="@+id/text"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Hello"/>
        
</LinearLayout>
```

```kotlin
// In Activity
setContentView(R.layout.activity_main)
val textView = findViewById<TextView>(R.id.text)
```

**Programmatic Layouts** (code only):
```kotlin
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    
    val linearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        layoutParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.MATCH_PARENT
        )
    }
    
    val textView = TextView(this).apply {
        text = "Hello"
        layoutParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        )
    }
    
    linearLayout.addView(textView)
    setContentView(linearLayout)
}
```

XML layouts are preferred because they separate UI definition from business logic, make it easier to visualize the UI without running the app, and allow Android Studio to provide layout previews.

### match_parent vs wrap_content

Two fundamental sizing values:

**`match_parent`** (or `fill_parent` in older code): The View should be as large as its parent (minus any padding). Use this when you want a View to fill available space.

**`wrap_content`**: The View should be just large enough to contain its content (plus any padding). Use this when you want a View to only take the space it needs.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">
    
    <!-- Button fills the full width but only takes its natural height -->
    <Button
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Full Width Button"/>
    
    <!-- Button only takes space needed for text -->
    <Button
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Small Button"/>
        
</LinearLayout>
```

You can also use specific dimensions like `android:layout_width="100dp"` or `android:layout_height="48dp"` when you need precise sizing.

---

## 6. LayoutInflater

### Converting XML to View Objects

LayoutInflater is a crucial component that converts your XML layout files into actual View objects. When you call `setContentView(R.layout.activity_main)`, the LayoutInflater reads the XML and creates the corresponding View hierarchy.

LayoutInflater is an Android system service that you can get from a Context:

```kotlin
// Getting LayoutInflater
val inflater = LayoutInflater.from(context)

// Or from an existing view
val inflater = view.parent as ViewGroup
```

### How XML Layouts Become Buttons and Text

When you define an XML layout like this:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">
    
    <TextView
        android:id="@+id/message"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Hello World"/>
    
    <Button
        android:id="@+id/clickMe"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Click Me"/>
        
</LinearLayout>
```

LayoutInflater parses each element and creates the corresponding Java/Kotlin objects:
- `<LinearLayout>` → `LinearLayout` object with vertical orientation
- `<TextView>` → `TextView` object with "Hello World" text
- `<Button>` → `Button` object with "Click Me" text

### The inflate() Method Explained

The `inflate()` method is the core of LayoutInflater. It has several overloads:

**inflate(resource, root)** - Basic usage:
```kotlin
val inflater = LayoutInflater.from(context)
val view = inflater.inflate(R.layout.my_layout, null)
```

**inflate(resource, root, attachToRoot)** - With root and attach control:
```kotlin
val view = inflater.inflate(R.layout.my_layout, parentView, false)
```

The `attachToRoot` parameter is important:
- `true`: The inflated view is added to the `root` ViewGroup immediately
- `false`: The inflated view is returned but NOT added to `root` (you'll add it yourself)

**Real Example - Fragment with custom layout**:
```kotlin
class MyFragment : Fragment() {
    
    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View? {
        // Inflate the layout for this fragment
        // container = parent ViewGroup (e.g., a FrameLayout in Activity)
        // false = don't attach to container yet (Fragment manages this)
        return inflater.inflate(R.layout.fragment_my, container, false)
    }
}
```

**Real Example - Adding a view programmatically**:
```kotlin
val inflater = LayoutInflater.from(context)
val newView = inflater.inflate(R.layout.item_layout, parentContainer, true)
// With true, the view is automatically added to parentContainer
```

**Common Mistake**:
```kotlin
// WRONG - inflating without root when you need to pass attachToRoot
val view = inflater.inflate(R.layout.my_layout, null) // May lose layout params!

// CORRECT - always pass a root when you need it
val view = inflater.inflate(R.layout.my_layout, parentView, false)
```

When you inflate a layout that will be placed inside another layout later, you need to pass the parent so that the correct LayoutParams are applied to the root view of the inflated layout.

---

## 7. Intents Deep Dive

### Intent = Message/Action

An `Intent` is a messaging object that Android uses to request an action from another component. Intents are how components communicate - they're the "messages" that tell the system to start an Activity, start a Service, or deliver a Broadcast.

Think of an Intent like a postcard:
- It has a destination (what component should receive it)
- It has an action (what should happen)
- It can carry data (extras)

### Explicit Intents

An explicit intent specifies exactly which component should handle it. You use the component's class name directly.

```kotlin
// Open a specific Activity in your app
val intent = Intent(this, SettingsActivity::class.java)
startActivity(intent)

// Open an Activity in another app (you know the exact class)
val intent = Intent(this, com.otherapp.SecondActivity::class.java)
startActivity(intent)
```

Explicit intents are predictable - you know exactly which component will handle the request because you specify it by name.

### Implicit Intents

An implicit intent doesn't specify a component. Instead, it describes an action and the system finds a component that can handle it.

```kotlin
// Open a URL in any browser
val intent = Intent(Intent.ACTION_VIEW).apply {
    data = Uri.parse("https://example.com")
}
startActivity(intent)

// Send an email
val intent = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_EMAIL, arrayOf("support@example.com"))
    putExtra(Intent.EXTRA_SUBJECT, "Help needed")
    putExtra(Intent.EXTRA_TEXT, "Body of email...")
}
startActivity(Intent.createChooser(intent, "Send email via..."))
```

When an implicit intent is fired, Android searches all installed apps for components that can handle that action. If multiple apps can handle it, Android shows a chooser dialog to the user.

### Intent Filters in Manifest

For an Activity to receive implicit intents, it must declare an intent filter in the manifest:

```xml
<activity android:name=".ShareActivity">
    <intent-filter>
        <!-- Action this Activity can handle -->
        <action android:name="android.intent.action.SEND"/>
        
        <!-- MIME types this Activity can handle -->
        <category android:name="android.intent.category.DEFAULT"/>
        <data android:mimeType="text/plain"/>
    </intent-filter>
    
    <intent-filter>
        <action android:name="android.intent.action.VIEW"/>
        <category android:name="android.intent.category.DEFAULT"/>
        <category android:name="android.intent.category.BROWSABLE"/>
        <data android:scheme="https"/>
    </intent-filter>
</activity>
```

The `DEFAULT` category is almost always required - Android will filter out components without it.

### Passing Data Between Activities

Intents carry data using "extras" - key-value pairs:

**Sending data**:
```kotlin
val intent = Intent(this, DetailsActivity::class.java).apply {
    putExtra("user_id", 12345)
    putExtra("username", "john_doe")
    putExtra("score", 98.5)
    putExtra("is_premium", true)
    
    // You can also pass a Bundle
    val bundle = Bundle().apply {
        putString("first_name", "John")
        putString("last_name", "Doe")
    }
    putExtras(bundle)
}
startActivity(intent)
```

**Receiving data**:
```kotlin
class DetailsActivity : AppCompatActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_details)
        
        // Retrieve individual extras
        val userId = intent.getIntExtra("user_id", 0)
        val username = intent.getStringExtra("username")
        val score = intent.getDoubleExtra("score", 0.0)
        val isPremium = intent.getBooleanExtra("is_premium", false)
        
        // Retrieve a Bundle
        val bundle = intent.getExtras()
        val firstName = bundle?.getString("first_name")
        
        // Use the data
        findViewById<TextView>(R.id.user_id).text = userId.toString()
        findViewById<TextView>(R.id.username).text = username
    }
}
```

For passing complex objects, you can:
1. Make the object implement `Serializable` or `Parcelable`
2. Use `putParcelableArrayListExtra()` for lists
3. Convert to JSON and pass as a String

```kotlin
// Using Parcelable (faster than Serializable)
data class User(val id: Int, val name: String) : Parcelable {
    constructor(parcel: Parcel) : this(
        parcel.readInt(),
        parcel.readString()!!
    )
    
    override fun writeToParcel(parcel: Parcel, flags: Int) {
        parcel.writeInt(id)
        parcel.writeString(name)
    }
    
    override fun describeContents(): Int = 0
}

// Sending
val intent = Intent(this, UserActivity::class.java).apply {
    putExtra("user", user)
}
startActivity(intent)

// Receiving
val user = intent.getParcelableExtra<User>("user")
```

---

## 8. Services Deep Dive

### Started Service vs Bound Service

Services have two fundamentally different lifecycles:

**Started Service**: Runs independently until something stops it. The calling component (like an Activity) starts it with `startService()` and can stop it with `stopService()`. The service continues running even if the component that started it is destroyed.

**Bound Service**: Other components bind to it with `bindService()`. The service runs only as long as something is bound to it. Multiple components can bind to the same service.

### onStartCommand() Return Values

When a started service is created, `onStartCommand()` is called. Its return value tells Android what to do if the service is killed while running:

```kotlin
class DownloadService : Service() {
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val url = intent?.getStringExtra("url") ?: return START_NOT_STICKY
        
        // START_STICKY: Recreate service if killed, restart with null intent
        // Use for services that should always be running
        
        // START_NOT_STICKY: Don't restart automatically
        // Use for services that can wait until explicitly started
        
        // START_REDELIVER_INTENT: Restart and redeliver the same intent
        // Use for services that must complete their work
        
        Thread {
            downloadFile(url)
            stopSelf(startId) // Stop if this was the last start request
        }.start()
        
        return START_NOT_STICKY
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
}
```

| Return Value | Behavior When Killed |
|--------------|---------------------|
| `START_STICKY` | Recreate service with null intent |
| `START_NOT_STICKY` | Don't recreate automatically |
| `START_REDELIVER_INTENT` | Recreate and redeliver the same intent |

### How Services Keep Running

A service runs on the main thread by default. For CPU-intensive work, you need to create your own thread or use a coroutine:

```kotlin
class DataProcessingService : Service() {
    
    private val serviceScope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "PROCESS_DATA" -> {
                val data = intent.getStringExtra("data")
                serviceScope.launch {
                    processData(data)
                    stopSelf(startId)
                }
            }
            "CANCEL" -> {
                serviceScope.cancel()
                stopSelf()
            }
        }
        
        return START_NOT_STICKY
    }
    
    private suspend fun processData(data: String?) {
        // Heavy processing happens here on background thread
        delay(2000) // Simulating work
    }
    
    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
}
```

### Foreground Service (Persistent Notification)

A foreground service displays a persistent notification indicating it's running. This is required for operations that the user should be aware of:

```kotlin
class MusicPlaybackService : Service() {
    
    companion object {
        const val NOTIFICATION_ID = 1
        const val CHANNEL_ID = "music_playback"
    }
    
    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Music Playing")
            .setContentText("Artist - Song Title")
            .setSmallIcon(R.drawable.ic_music)
            .setOngoing(true) // Can't be swiped away
            .addAction(R.drawable.ic_pause, "Pause", createPauseIntent())
            .addAction(R.drawable.ic_stop, "Stop", createStopIntent())
            .build()
        
        // startForeground() makes this a foreground service
        startForeground(NOTIFICATION_ID, notification)
        
        return START_STICKY
    }
    
    private fun createNotificationChannel() {
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Music Playback",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "Shows when music is playing"
        }
        
        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(channel)
    }
    
    private fun createPauseIntent(): PendingIntent {
        val intent = Intent(this, MusicPlaybackService::class.java).apply {
            action = "PAUSE"
        }
        return PendingIntent.getService(this, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    }
    
    private fun createStopIntent(): PendingIntent {
        val intent = Intent(this, MusicPlaybackService::class.java).apply {
            action = "STOP"
        }
        return PendingIntent.getService(this, 1, intent, PendingIntent.FLAG_IMMUTABLE)
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
}
```

Foreground services are used for:
- Music/video playback
- GPS navigation
- Fitness tracking
- File downloads
- Any operation where the user benefits from knowing it's running

---

## 9. BroadcastReceiver Deep Dive

### Static vs Dynamic Receivers

BroadcastReceivers listen for system-wide broadcasts. You can register them in two ways:

**Static Receiver** (in manifest): Always registered, works even if app isn't running. Called even if your app is closed.

```xml
<!-- In AndroidManifest.xml -->
<receiver 
    android:name=".BootCompletedReceiver"
    android:exported="true">
    <intent-filter>
        <action android:name="android.intent.action.BOOT_COMPLETED"/>
        <action android:name="android.intent.action.BATTERY_LOW"/>
    </intent-filter>
</receiver>
```

```kotlin
// BootCompletedReceiver.kt
class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action == Intent.ACTION_BOOT_COMPLETED) {
            // Start your service after boot
            val serviceIntent = Intent(context, MyStartupService::class.java)
            context?.startService(serviceIntent)
        }
    }
}
```

**Dynamic Receiver** (in code): Only registered when your app/component is running. Must be explicitly registered and unregistered.

```kotlin
class MyActivity : AppCompatActivity() {
    
    private val batteryReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == Intent.ACTION_BATTERY_LOW) {
                // Show low battery warning
                showLowBatteryWarning()
            }
        }
    }
    
    override fun onStart() {
        super.onStart()
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_BATTERY_LOW)
            addAction(Intent.ACTION_BATTERY_CHANGED)
        }
        registerReceiver(batteryReceiver, filter)
    }
    
    override fun onStop() {
        super.onStop()
        unregisterReceiver(batteryReceiver)
    }
}
```

### How to Receive System Events

Android sends many system broadcasts. Common ones:

| Action | When Sent |
|--------|-----------|
| `ACTION_BOOT_COMPLETED` | Device finished booting |
| `ACTION_BATTERY_LOW` | Battery level is low |
| `ACTION_BATTERY_CHANGED` | Battery level changed |
| `ACTION_POWER_CONNECTED` | Charger connected |
| `ACTION_POWER_DISCONNECTED` | Charger disconnected |
| `ACTION_SCREEN_OFF` | Screen turned off |
| `ACTION_SCREEN_ON` | Screen turned on |
| `ACTION_USER_PRESENT` | User unlocked device |
| `ACTION_CONFIGURATION_CHANGED` | Device configuration changed |
| `CONNECTIVITY_CHANGE` | Network state changed (deprecated, use NetworkCallback) |

### LocalBroadcastManager

`LocalBroadcastManager` is a deprecated pattern that was used for sending broadcasts within your app (not system-wide). It was useful for component communication within the same app.

```kotlin
// Sending a local broadcast
val intent = Intent("com.example.myapp.MY_ACTION").apply {
    putExtra("data", "some value")
}
LocalBroadcastManager.getInstance(this).sendBroadcast(intent)
```

```kotlin
// Receiving a local broadcast
val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action == "com.example.myapp.MY_ACTION") {
            val data = intent.getStringExtra("data")
            handleData(data)
        }
    }
}

LocalBroadcastManager.getInstance(this).registerReceiver(
    receiver,
    IntentFilter("com.example.myapp.MY_ACTION")
)
```

**Important**: `LocalBroadcastManager` is deprecated. For in-app communication, use:
- Direct method calls between components
- Kotlin Flow or LiveData for reactive updates
- Event bus libraries like EventBus or RxJava

Modern alternatives for local-only broadcasts involve just using LiveData or Kotlin coroutine-based patterns that don't involve the overhead of the broadcast system.

---

## 10. Android Resources System

### res/ Folder Structure

Android projects organize non-code files in the `res/` directory. Each subdirectory contains a specific type of resource:

```
res/
├── animator/          # Animation files for property animations
├── anim/              # Tween animations (deprecated in favor of animator)
├── color/             # Color state lists
├── drawable/          # Images and drawable XML files
├── layout/            # XML layout files
├── menu/              # Menu XML files
├── mipmap-*/          # App icons (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi)
├── navigation/        # Navigation graph XML files
├── raw/               # Raw files (audio, video, documents)
├── values/           # Strings, colors, styles, dimensions, integers
├── values-night/      # Dark mode variants
├── values-sw600dp/    # Tablet variants
└── xml/               # App data like backup rules, preferences
```

### R.java - Resource IDs

During build, Android generates the `R` class containing integer constants for every resource. You use these IDs to reference resources in code:

```kotlin
// R.java (auto-generated, don't edit manually)
public final class R {
    public static final class layout {
        public static final int activity_main = 0x7f0a0000;
        public static final int fragment_home = 0x7f0a0001;
    }
    
    public static final class id {
        public static final int submit_button = 0x7f0b0000;
        public static final int title_text = 0x7f0b0001;
    }
    
    public static final class string {
        public static final int app_name = 0x7f0c0000;
        public static final int submit = 0x7f0c0001;
    }
}
```

You reference resources using this notation:

```kotlin
// Accessing resources in code
val buttonText = getString(R.string.submit)
val color = getColor(R.color.primary)
val dimension = resources.getDimension(R.dimen.padding_large)

// In XML
android:text="@string/submit"
android:textColor="@color/primary"
android:padding="@dimen/padding_large"
```

### String Resources, Colors, Styles

**String resources** (`res/values/strings.xml`):
```xml
<resources>
    <string name="app_name">My Application</string>
    <string name="welcome_message">Welcome, %1$s!</string>
    <string name="item_count">%d items remaining</string>
    
    <string-array name="countries">
        <item>United States</item>
        <item>Canada</item>
        <item>United Kingdom</item>
    </string-array>
</resources>
```

```kotlin
// Using string resources
val appName = getString(R.string.app_name)
val welcome = getString(R.string.welcome_message, "John")
val count = getString(R.string.item_count, 5)

// Formatting multiple items
val message = getString(R.string.welcome_message, "John")
```

**Color resources** (`res/values/colors.xml`):
```xml
<resources>
    <color name="primary">#2196F3</color>
    <color name="primary_dark">#1976D2</color>
    <color name="accent">#FF5722</color>
    <color name="white">#FFFFFF</color>
    <color name="black">#000000</color>
    <color name="semi_transparent_black">#80000000</color>
    
    <!-- Color state list for buttons -->
    <color name="button_background">@color/primary</color>
    <color name="button_disabled">#CCCCCC</color>
</resources>
```

**Style resources** (`res/values/styles.xml`):
```xml
<resources>
    <!-- Base application theme -->
    <style name="AppTheme" parent="Theme.MaterialComponents.DayNight.DarkActionBar">
        <item name="colorPrimary">@color/primary</item>
        <item name="colorPrimaryDark">@color/primary_dark</item>
        <item name="colorAccent">@color/accent</item>
    </style>
    
    <!-- Button style -->
    <style name="PrimaryButton" parent="Widget.MaterialComponents.Button">
        <item name="android:textColor">@color/white</item>
        <item name="backgroundTint">@color/primary</item>
        <item name="cornerRadius">8dp</item>
    </style>
    
    <!-- Text styles -->
    <style name="TitleText">
        <item name="android:textSize">24sp</item>
        <item name="android:textColor">@color/black</item>
        <item name="android:textStyle">bold</item>
    </style>
</resources>
```

### Handling Different Screen Sizes

Android provides multiple resource qualifiers to handle different screen sizes and densities:

**Density qualifiers** (for images):
```
drawable-mdpi/   # Medium density (~160dpi)
drawable-hdpi/   # High density (~240dpi)
drawable-xhdpi/  # Extra high density (~320dpi)
drawable-xxhdpi/ # Extra extra high density (~480dpi)
drawable-xxxhdpi/# Extra extra extra high density (~640dpi)
```

**Size qualifiers**:
```
values/         # Default (phones)
values-sw600dp/ # Smallest width 600dp (7" tablets)
values-sw720dp/ # Smallest width 720dp (10" tablets)
```

**Example - providing different layouts**:
```
layout/                 # Default phone layout
layout-sw600dp/         # 7" tablet layout (2-pane)
layout-sw720dp/         # 10" tablet layout (2-pane)
layout-land/            # Landscape orientation
```

**Dimension resources for different sizes** (`res/values/dimens.xml`):
```xml
<resources>
    <dimen name="text_size_small">12sp</dimen>
    <dimen name="text_size_medium">16sp</dimen>
    <dimen name="text_size_large">20sp</dimen>
    <dimen name="padding">8dp</dimen>
</resources>
```

```xml
<!-- res/values-sw600dp/dimens.xml -->
<resources>
    <dimen name="text_size_small">14sp</dimen>
    <dimen name="text_size_medium">18sp</dimen>
    <dimen name="text_size_large">24sp</dimen>
    <dimen name="padding">16dp</dimen>
</resources>
```

Android automatically uses the resources that best match the device's configuration. When the app runs on a 10" tablet, it uses the values from `values-sw600dp/`. On a phone, it uses the default `values/`.

---

## 11. Permissions System

### Normal vs Dangerous Permissions

Android categorizes permissions into two protection levels:

**Normal Permissions**: Don't directly threaten user privacy. Android automatically grants them at install time. Examples:
- `INTERNET` - Network access
- `ACCESS_NETWORK_STATE` - Read network status
- `BLUETOOTH` - Use Bluetooth
- `ACCESS_WIFI_STATE` - Read WiFi status
- `VIBRATE` - Vibrate the device
- `WAKE_LOCK` - Prevent device from sleeping

**Dangerous Permissions**: Access user private data or control hardware that can affect user. Require explicit user approval:
- `READ_CONTACTS` / `WRITE_CONTACTS` - Access contacts
- `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE` - Access files
- `CAMERA` - Use camera
- `RECORD_AUDIO` - Use microphone
- `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` - Access location
- `READ_SMS` / `SEND_SMS` - Access messages
- `CALL_PHONE` - Make phone calls
- `READ_CALENDAR` / `WRITE_CALENDAR` - Access calendar

### Permission Groups

Dangerous permissions are grouped into categories. Granting one permission in a group grants all permissions in that group:

| Group | Permissions |
|------|-------------|
| `CONTACTS` | `READ_CONTACTS`, `WRITE_CONTACTS`, `GET_ACCOUNTS` |
| `CALENDAR` | `READ_CALENDAR`, `WRITE_CALENDAR` |
| `CAMERA` | `CAMERA` |
| `LOCATION` | `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` |
| `MICROPHONE` | `RECORD_AUDIO` |
| `PHONE` | `READ_PHONE_STATE`, `CALL_PHONE`, `READ_CALL_LOG`, etc. |
| `SENSORS` | `BODY_SENSORS` |
| `SMS` | `SEND_SMS`, `RECEIVE_SMS`, `READ_SMS`, etc. |
| `STORAGE` | `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` |

### Runtime Permission Requests (Android 6.0+)

Before Android 6.0 (API 23), all permissions were granted at install time. Starting with 6.0, dangerous permissions must be requested at runtime, and users can revoke them anytime.

**File**: `MainActivity.kt`
```kotlin
class MainActivity : AppCompatActivity() {
    
    private val CAMERA_PERMISSION_CODE = 100
    private val LOCATION_PERMISSION_CODE = 101
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        findViewById<Button>(R.id.camera_button).setOnClickListener {
            requestCameraPermission()
        }
        
        findViewById<Button>(R.id.location_button).setOnClickListener {
            requestLocationPermission()
        }
    }
    
    private fun requestCameraPermission() {
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            // Permission already granted
            openCamera()
        } else {
            // Request permission
            requestPermissions(
                arrayOf(Manifest.permission.CAMERA),
                CAMERA_PERMISSION_CODE
            )
        }
    }
    
    private fun requestLocationPermission() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
            getLocation()
        } else {
            requestPermissions(
                arrayOf(Manifest.permission.ACCESS_FINE_LOCATION),
                LOCATION_PERMISSION_CODE
            )
        }
    }
    
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        
        when (requestCode) {
            CAMERA_PERMISSION_CODE -> {
                if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                    openCamera()
                } else {
                    showPermissionDeniedMessage("Camera")
                }
            }
            LOCATION_PERMISSION_CODE -> {
                if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                    getLocation()
                } else {
                    showPermissionDeniedMessage("Location")
                }
            }
        }
    }
    
    private fun openCamera() {
        // Open camera implementation
        Toast.makeText(this, "Camera opened", Toast.LENGTH_SHORT).show()
    }
    
    private fun getLocation() {
        // Get location implementation
        Toast.makeText(this, "Getting location", Toast.LENGTH_SHORT).show()
    }
    
    private fun showPermissionDeniedMessage(permission: String) {
        Toast.makeText(
            this,
            "$permission permission is required for this feature",
            Toast.LENGTH_LONG
        ).show()
    }
}
```

### Modern Permission Handling with ActivityResult API

For cleaner code, Android provides the `ActivityResult` API:

```kotlin
class MainActivity : AppCompatActivity() {
    
    private val cameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            openCamera()
        } else {
            showPermissionDeniedMessage("Camera")
        }
    }
    
    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fineLocationGranted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        val coarseLocationGranted = permissions[Manifest.permission.ACCESS_COARSE_LOCATION] ?: false
        
        when {
            fineLocationGranted -> getFineLocation()
            coarseLocationGranted -> getCoarseLocation()
            else -> showPermissionDeniedMessage("Location")
        }
    }
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        findViewById<Button>(R.id.camera_button).setOnClickListener {
            cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
        }
        
        findViewById<Button>(R.id.location_button).setOnClickListener {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }
    
    private fun openCamera() {
        Toast.makeText(this, "Camera opened", Toast.LENGTH_SHORT).show()
    }
    
    private fun getFineLocation() {
        Toast.makeText(this, "Getting precise location", Toast.LENGTH_SHORT).show()
    }
    
    private fun getCoarseLocation() {
        Toast.makeText(this, "Getting approximate location", Toast.LENGTH_SHORT).show()
    }
    
    private fun showPermissionDeniedMessage(permission: String) {
        Toast.makeText(
            this,
            "$permission permission is required for this feature",
            Toast.LENGTH_LONG
        ).show()
    }
}
```

### PERMISSION_GRANTED vs DENIED

The permission request result is simple:

| Result | Meaning |
|--------|---------|
| `PERMISSION_GRANTED` | User approved the permission |
| `PERMISSION_DENIED` | User denied the permission (or didn't respond) |

When denied, you should:
1. Show a message explaining why the permission is needed
2. Provide a way to open app settings where the user can manually grant it

```kotlin
private fun openAppSettings() {
    val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        data = Uri.fromParts("package", packageName, null)
    }
    startActivity(intent)
}
```

Always handle the case where permission is denied gracefully. Don't block the user from using your app entirely - just disable the features that require that permission.

---

## Conclusion

You've now explored the core concepts of native Android development. Here's a summary of what you learned:

1. **Native vs Cross-Platform**: Native Android gives you maximum control and performance by running Java/Kotlin directly on the Android Runtime, while frameworks like React Native add a bridge layer that introduces overhead.

2. **Build System**: Gradle handles the entire build process from compiling code to packaging APKs, using configuration files to manage dependencies and build variants.

3. **Application Class**: The entry point for your app, created when your app's process starts, used for global initialization and state.

4. **Activity Lifecycle**: Activities move through states (created, started, resumed, paused, stopped, destroyed) with specific callbacks for each transition.

5. **Views and Layouts**: UI components organized in ViewGroups using layouts like LinearLayout, RelativeLayout, and ConstraintLayout.

6. **LayoutInflater**: Converts XML layout files into actual View objects at runtime.

7. **Intents**: The messaging system for launching Activities, starting Services, and delivering Broadcasts, with explicit (specific target) and implicit (system chooses) variants.

8. **Services**: Background components for long-running tasks, either started (independent) or bound (client-server), with foreground services displaying persistent notifications.

9. **BroadcastReceivers**: Listen for system-wide broadcasts either statically (in manifest) or dynamically (in code).

10. **Resources System**: Organized resource directories with automatic handling of different screen sizes and densities.

11. **Permissions**: User approval required for dangerous permissions at runtime, with normal permissions auto-granted at install.

With these fundamentals, you have a solid foundation for building native Android applications. The next steps would be to explore data persistence (Room database), networking (Retrofit), and modern UI toolkit (Jetpack Compose), and dependency injection (Hilt).

---

*Document created for educational purposes. Android development evolves rapidly - always refer to the [official Android documentation](https://developer.android.com/docs) for the latest best practices.*
