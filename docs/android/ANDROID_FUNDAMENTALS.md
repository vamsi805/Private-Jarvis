# Android Fundamentals: A Guide for Web Developers

Welcome to Android development! If you know how to build websites, you're already halfway there. Android development shares many conceptual similarities with web development - you still have layouts, user interactions, state management, and event handling. The difference is that instead of HTML/CSS/JavaScript running in a browser, you'll be writing Kotlin (or Java) that runs directly on a Linux-based operating system optimized for mobile devices.

This guide will take you from understanding what Android really is under the hood to grasping the fundamental building blocks of every Android application.

---

## Table of Contents

1. [What is Android OS?](#1-what-is-android-os)
2. [Android Architecture Layers](#2-android-architecture-layers)
3. [What is a Process in Android?](#3-what-is-a-process-in-android)
4. [What is an Activity?](#4-what-is-an-activity)
5. [What is a Service?](#5-what-is-a-service)
6. [What is a BroadcastReceiver?](#6-what-is-a-broadcastreceiver)
7. [Android IPC (Inter-Process Communication)](#7-android-ipc-inter-process-communication)
8. [Android Manifest](#8-android-manifest)
9. [App Lifecycle](#9-app-lifecycle)
10. [Task and Back Stack](#10-task-and-back-stack)

---

## 1. What is Android OS?

### Linux at the Core

At its heart, Android is built on the Linux kernel. The kernel is the core of any operating system - it's the bridge between your software and the physical hardware. It handles memory management, process scheduling, file system operations, and security.

Think of the Linux kernel like the browser engine (V8, SpiderMonkey, etc.) that powers web browsers. Just as a browser uses an engine to interpret HTML, CSS, and JavaScript, Android uses the Linux kernel to run applications. But instead of web content, the kernel manages native Android applications written in Kotlin or Java.

### Android is a Linux Distribution

You might be familiar with Linux distributions like Ubuntu, Debian, or Fedora. Android is essentially another Linux distribution, but designed specifically for mobile devices like phones and tablets.

Here's how Android differs from traditional desktop Linux distributions:

| Aspect | Desktop Linux | Android |
|--------|---------------|---------|
| **Primary Input** | Keyboard + Mouse | Touchscreen |
| **User Interface** | Desktop Environment (GNOME, KDE) | Android UI Framework |
| **Package Manager** | apt, dnf, pacman | Google Play / APK files |
| **System Daemons** | Many generic services | Mobile-optimized services |
| **Default User** | Single user with sudo | Multi-user with app isolation |

### Open Source vs Stock Android

**AOSP (Android Open Source Project)** is the open-source foundation that Google releases. Anyone can download it, modify it, and build their own Android version. This is what forms the base of all Android variants.

**Stock Android** (or Pixel Android) is Google's own version of Android that runs on Pixel devices. It represents AOSP with Google's specific customizations, optimizations, and pre-installed apps like the Google Play Store.

**Manufacturer ROMs** are what Samsung, Xiaomi, OnePlus, and other manufacturers create by taking AOSP and adding:
- Their own custom UI (Samsung's One UI, Xiaomi's MIUI, etc.)
- Pre-installed apps
- Device-specific drivers and optimizations
- Additional features

**Why does this matter to you as a developer?**

When you test your app on a Pixel device running stock Android, you get the purest Android experience. When you test on a Samsung Galaxy, you might encounter behaviors specific to Samsung's software. This is why testing on multiple devices is important in Android development - similar to how testing on Chrome, Firefox, and Safari can reveal browser-specific quirks in web development.

---

## 2. Android Architecture Layers

Understanding Android's architecture is crucial. Each layer builds on the one below it, and each has a specific purpose. Here's the complete picture:

```
┌─────────────────────────────────────┐
│      Applications (Apps)           │  ← You write apps here
├─────────────────────────────────────┤
│   Application Framework            │  ← APIs Android provides
├─────────────────────────────────────┤
│   Native C/C++ Libraries          │  ← SQLite, OpenGL, etc
├─────────────────────────────────────┤
│   Android Runtime (ART)            │  ← Runs your app code
├─────────────────────────────────────┤
│   HAL (Hardware Abstraction)       │  ← Hardware interfaces
├─────────────────────────────────────┤
│   Linux Kernel                    │  ← Core OS
└─────────────────────────────────────┘
```

### Layer 1: Linux Kernel

The foundation of everything. The Linux kernel in Android handles:

- **Process Management**: Scheduling when apps run and for how long
- **Memory Management**: Allocating RAM to apps and the system
- **Security**: Isolating apps from each other using Linux user permissions
- **Hardware Drivers**: Communicating with WiFi, Bluetooth, camera, etc.

This is similar to how the browser engine provides the low-level foundation for JavaScript execution, though at a much deeper OS level.

### Layer 2: Hardware Abstraction Layer (HAL)

The HAL sits between the kernel and the higher-level libraries. It provides a standardized interface that app developers don't need to worry about the specifics of how each hardware manufacturer implements things.

For example, when your app wants to take a photo, it calls the Android camera API. The HAL translates these calls into specific instructions for whatever camera hardware is in the device - whether it's a Sony sensor, Samsung sensor, or something else.

**Web developer analogy**: Think of the HAL like browser vendor prefixes (webkit- moz-). The API you write is the same, but the HAL handles the underlying implementation differences.

### Layer 3: Android Runtime (ART)

The Android Runtime is where your application code actually executes. 

**In older Android versions** (before 5.0), the runtime was called Dalvik. Apps were compiled to Dalvik bytecode and executed in a virtual machine.

**In modern Android**, ART compiles your app's bytecode ahead-of-time (AOT) into native machine code. This makes apps start faster and run more efficiently. When you install an app from the Play Store, ART compiles the bytecode to native code for your specific processor architecture (arm64, arm32, x86, etc.).

**Why should you care?**

As a web developer, you can think of ART as a combination of:
- The JavaScript engine (V8) that runs your JS code
- The browser's JIT (Just-In-Time) compiler that optimizes execution
- Service Workers that run in the background

ART executes the Kotlin/Java code that makes up your Android app, managing memory, threading, and garbage collection.

### Layer 4: Native C/C++ Libraries

Android includes a set of native libraries written in C and C++ that provide core functionality:

| Library | Purpose |
|---------|---------|
| **OpenGL ES** | 3D graphics rendering |
| **SQLite** | Local database storage |
| **OpenSSL** | Cryptography and secure communications |
| **libpng, libjpeg** | Image encoding/decoding |
| **Media Framework** | Audio and video playback/recording |
| **WebKit** | Web content rendering (used by WebView) |
| **FreeType** | Font rendering |

These libraries are the same ones used by many desktop applications and are highly optimized. Your app can use them through Java/Kotlin interfaces that Android provides.

**Web developer analogy**: These are like native Node.js modules written in C/C++ that provide functionality impossible or slow to implement in JavaScript alone (like image processing with Sharp, or cryptography).

### Layer 5: Application Framework

This is the layer you'll interact with most as a developer. The Application Framework provides all the APIs you use to build apps:

- **Activity Manager**: Manages app lifecycle and navigation
- **Window Manager**: Handles screen layouts and displaying content
- **Content Providers**: Share data between apps
- **Notification Manager**: Display system notifications
- **Package Manager**: Information about installed apps
- **Telephony Manager**: Phone call functionality
- **Location Manager**: GPS and location services
- **Resource Manager**: Access to strings, images, layouts, etc.

**Web developer analogy**: The Application Framework is like the Web APIs provided by browsers - the DOM API, Fetch API, Web Audio API, etc. - that you use to build web applications.

### Layer 6: Applications

This is where your app sits. The top layer of the architecture. When you write "Hello World" in Android, you're writing code at this layer.

Apps are typically written in Kotlin (preferred) or Java, using the Android SDK (Software Development Kit) which provides the tools and libraries needed to interact with the Application Framework.

---

## 3. What is a Process in Android?

### The Analogy: Browser Tabs as Processes

In web development, you can think of each browser tab as its own somewhat isolated environment. If one tab crashes, others often survive. If one tab uses too much memory, it might be killed by the browser.

Android processes work similarly, but more strictly. Each running application (or parts of an application) runs in its own process.

### What is a Process?

A **process** is a running program. When you tap an app icon, Android creates a new process and runs the app inside it. The process has:

- Its own memory space
- Its own execution thread (by default)
- A unique Process ID (PID)
- Its own user ID (UID) for security purposes

### Linux User Separation

Here's something cool: In Android, each app gets its own Linux user ID. This is a fundamental security feature.

```
Process: com.example.myapp (PID: 12345)
  └── User ID: u10042
  └── Memory Space: 0x7f000000 - 0x7f100000
  └── Files: Can only access /data/data/com.example.myapp/

Process: com.otherapp (PID: 12346)
  └── User ID: u10043
  └── Memory Space: 0x7f100000 - 0x7f200000
  └── Files: Can only access /data/data/com.otherapp/
```

This is like how in web development, iframes from different origins are isolated from each other. A webpage from `example.com` cannot access the cookies or localStorage of `other.com`. Android's process isolation is similar but at the OS level.

**Why does this matter?**

- App A cannot read App B's files (unless explicitly shared)
- If App B crashes, it doesn't affect App A
- Each app has controlled access to system resources

### Multi-Process Applications

While each app typically runs in one process, an app can request components (Activities, Services) to run in separate processes. This is less common but useful for:

- Running a widget update in isolation
- Preventing a memory leak in one part from crashing the whole app
- Utilizing multiple CPU cores for heavy computation

```kotlin
// In AndroidManifest.xml, you can specify a component runs in a different process:
<service
    android:name=".MyService"
    android:process=":background" />
```

The `:background` means this service runs in a process named `com.example.myapp:background`.

---

## 4. What is an Activity?

### The Building Block of Android UI

If **processes** are like browser tabs, then **Activities** are like the individual web pages within each tab. An Activity represents a single screen with a user interface.

Think of an Android app like a website:
- A website has multiple web pages (Home, About, Contact)
- An Android app has multiple Activities (Login screen, Home screen, Settings screen)
- You navigate between web pages using links
- You navigate between Activities using Intents

### Activity = One Screen with UI

Every Activity corresponds to one screen of content that the user can interact with. An Activity is responsible for:

1. **Creating a Window**: The visual surface where your UI is drawn
2. **Managing the UI Lifecycle**: Responding to the activity becoming visible, hidden, etc.
3. **Handling User Input**: Touches, clicks, keystrokes
4. **Coordinating with the System**: Telling the system about menu options, the title, etc.

### Example: Email App Activities

A typical email app might have these Activities:

```
App: EmailClient
├── LoginActivity      → Login screen (username/password)
├── InboxActivity      → List of emails
├── EmailDetailActivity → Viewing a single email
├── ComposeActivity    → Writing a new email
└── SettingsActivity   → App settings
```

### Creating an Activity

Here's what a basic Activity looks like in Kotlin:

```kotlin
class MainActivity : AppCompatActivity() {
    
    // Called when the activity is first created
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Set the layout for this activity
        setContentView(R.layout.activity_main)
        
        // Find views and set up listeners
        val button = findViewById<Button>(R.id.submit_button)
        button.setOnClickListener {
            // Handle the click
        }
    }
    
    // Called when activity becomes visible
    override fun onStart() {
        super.onStart()
    }
    
    // Called when activity starts interacting with user
    override fun onResume() {
        super.onResume()
    }
}
```

### The Layout XML

In web development, you separate HTML (structure) from CSS (styling). Similarly, Android separates the UI layout from the code:

**Layout XML** (`res/layout/activity_main.xml`):
```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/title_text"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Welcome!"
        android:textSize="24sp"/>

    <Button
        android:id="@+id/submit_button"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Submit"/>

</LinearLayout>
```

This is similar to how you'd have:
```html
<!-- HTML structure -->
<div class="container">
    <h1 class="title">Welcome!</h1>
    <button class="submit-btn">Submit</button>
</div>
```

### Navigation Between Activities

In web development, you navigate between pages using `<a href="page2.html">` or `window.location.href = 'page2.html'`.

In Android, you navigate between Activities using **Intents**:

```kotlin
// From web dev: window.location.href = '/about'
val intent = Intent(this, AboutActivity::class.java)
startActivity(intent)
```

You can also pass data between Activities, similar to URL query parameters:

```kotlin
// Sending data (like: /profile?user_id=123)
val intent = Intent(this, ProfileActivity::class.java).apply {
    putExtra("user_id", 123)
    putExtra("username", "john_doe")
}
startActivity(intent)

// Receiving data (like accessing: req.query.user_id)
val userId = intent.getIntExtra("user_id", 0)
val username = intent.getStringExtra("username")
```

---

## 5. What is a Service?

### Background Work Without UI

While Activities are visible screens, **Services** run in the background without any user interface. They're perfect for tasks that need to continue running even when the user switches to another app.

**Web developer analogy**: Services are similar to Web Workers or Service Workers in web development:

- **Web Workers**: Run JavaScript in the background to perform heavy computation without blocking the main thread
- **Service Workers**: Run in the background, can intercept network requests, cache content, even when the website isn't open
- **Android Services**: Run in the background, can perform long-running operations, can survive the user leaving the app

### Types of Services

#### 1. Started Service

Runs indefinitely until something explicitly stops it:

```kotlin
class DownloadService : Service() {
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // This service runs until STOP_SERVICE is called
        val downloadUrl = intent?.getStringExtra("url")
        
        // Start downloading...
        Thread {
            downloadFile(downloadUrl)
            stopSelf() // Done, stop ourselves
        }.start()
        
        // START_STICKY = Android will recreate this service if it's killed
        return START_STICKY
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
}
```

**Use cases**: File downloads, processing large amounts of data, syncing with a server.

#### 2. Foreground Service

A service that the user is actively aware of. Android displays a persistent notification indicating the task is running:

```kotlin
class MusicPlayerService : Service() {
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = NotificationCompat.Builder(this, "music_channel")
            .setContentTitle("Playing Music")
            .setContentText("Song Name - Artist")
            .setSmallIcon(R.drawable.ic_music)
            .build()
        
        // This makes it a foreground service with persistent notification
        startForeground(NOTIFICATION_ID, notification)
        
        return START_STICKY
    }
}
```

**Use cases**: Music playback, GPS navigation, fitness tracking - tasks where the user benefits from knowing it's running.

**Web developer analogy**: This is like a Web Worker that uses the Notifications API to show "This app is running in the background."

#### 3. Bound Service

A service that other components bind to and interact with directly:

```kotlin
class LocalService : Service() {
    
    private val binder = LocalBinder()
    
    inner class LocalBinder : Binder() {
        fun getService(): LocalService = this@LocalService
    }
    
    override fun onBind(intent: Intent?): IBinder = binder
}

// In an Activity, you bind to the service:
val serviceConnection = object : ServiceConnection {
    override fun onServiceConnected(name: ComponentName?, service: IBinder?) {
        val binder = service as LocalService.LocalBinder
        val localService = binder.getService()
        // Now you can call methods on localService
    }
    
    override fun onServiceDisconnected(name: ComponentName?) {}
}

bindService(Intent(this, LocalService::class.java), serviceConnection, Context.BIND_AUTO_CREATE)
```

**Use cases**: Local file processing, calculations, any service that Activities need to query directly.

### Service vs Thread

This is a critical distinction:

- **Service**: A component that can run in the background. It's not a thread.
- **Thread**: Where code execution happens.

A Service runs on the main thread by default! If you do heavy work in a Service without creating your own thread, you'll block the UI of any Activity that's in the foreground.

**Correct approach for heavy work in a Service**:
```kotlin
class MyService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // This runs on main thread - don't block here!
        
        Thread {
            // This runs on a background thread
            doHeavyWork()
            stopSelf()
        }.start()
        
        return START_STICKY
    }
}
```

Or use Kotlin Coroutines for cleaner async code:
```kotlin
class MyService : Service() {
    private val scope = CoroutineScope(Dispatchers.Default)
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        scope.launch {
            doHeavyWork()
            stopSelf()
        }
        return START_STICKY
    }
}
```

---

## 6. What is a BroadcastReceiver?

### Listening for System Events

A **BroadcastReceiver** is a component that listens for and responds to system-wide announcements or events. It's Android's way of telling apps "something happened" across the entire system.

**Web developer analogy**: This is like the browser's event system:

```javascript
// Browser events you can listen for:
document.addEventListener('online', () => { /* connectivity restored */ });
document.addEventListener('offline', () => { /* connectivity lost */ });
window.addEventListener('beforeunload', () => { /* user leaving */ });
```

BroadcastReceivers work similarly - apps can register to be notified when specific system events occur.

### Types of Broadcasts

#### System Broadcasts

Android sends these automatically when system events occur:

| Action String | When It's Sent |
|---------------|----------------|
| `android.intent.action.BOOT_COMPLETED` | Device finished booting |
| `android.intent.action.BATTERY_LOW` | Battery level is low |
| `android.intent.action.BATTERY_CHANGED` | Battery level changed |
| `android.intent.action.PACKAGE_INSTALLED` | App was installed |
| `android.intent.action.PACKAGE_REMOVED` | App was uninstalled |
| `android.intent.action.CONNECTIVITY_CHANGE` | Network state changed |
| `android.intent.action.SCREEN_OFF` | Screen turned off |
| `android.intent.action.SCREEN_ON` | Screen turned on |
| `android.intent.action.NEW_OUTGOING_CALL` | Outgoing call is being made |

#### Custom Broadcasts

Apps can also send their own broadcasts that other apps can listen to:

```kotlin
// Sending a custom broadcast:
val intent = Intent("com.example.MY_CUSTOM_ACTION").apply {
    putExtra("message", "Hello from my app!")
}
sendBroadcast(intent)
```

### Creating a BroadcastReceiver

#### Option 1: Extend BroadcastReceiver class

```kotlin
class MyReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        when (intent?.action) {
            Intent.ACTION_BOOT_COMPLETED -> {
                // Device just booted, start our service
                val serviceIntent = Intent(context, MyService::class.java)
                context?.startService(serviceIntent)
            }
            Intent.ACTION_BATTERY_LOW -> {
                // Battery is low, maybe save data
            }
        }
    }
}
```

#### Option 2: Register in Manifest (always listening)

```xml
<receiver android:name=".MyReceiver">
    <intent-filter>
        <action android:name="android.intent.action.BOOT_COMPLETED"/>
        <action android:name="android.intent.action.BATTERY_LOW"/>
    </intent-filter>
</receiver>
```

#### Option 3: Register in code (only while app/component is running)

```kotlin
val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        // Handle the broadcast
    }
}

val filter = IntentFilter().apply {
    addAction(Intent.ACTION_BATTERY_LOW)
    addAction("com.example.MY_CUSTOM_ACTION")
}

registerReceiver(receiver, filter)

// Don't forget to unregister when done:
unregisterReceiver(receiver)
```

### Real-World Example: Notification Action Receiver

Here's how a music app might handle notification actions:

```kotlin
class NotificationActionReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        when (intent?.action) {
            "ACTION_PLAY" -> {
                // Resume playback
                val serviceIntent = Intent(context, MusicService::class.java).apply {
                    action = "ACTION_PLAY"
                }
                context?.startService(serviceIntent)
            }
            "ACTION_PAUSE" -> {
                // Pause playback
                val serviceIntent = Intent(context, MusicService::class.java).apply {
                    action = "ACTION_PAUSE"
                }
                context?.startService(serviceIntent)
            }
            "ACTION_NEXT" -> {
                // Skip to next track
                val serviceIntent = Intent(context, MusicService::class.java).apply {
                    action = "ACTION_NEXT"
                }
                context?.startService(serviceIntent)
            }
        }
    }
}
```

---

## 7. Android IPC (Inter-Process Communication)

### How Apps Talk to Each Other

In web development, if you have multiple windows or tabs from the same origin, they can communicate via `postMessage()`. Cross-origin communication is more restricted and typically requires mechanisms like CORS or postMessage.

Android has its own communication system for when apps (or components within the same app running in different processes) need to talk to each other.

### Intent: The Primary IPC Mechanism

**Intents** are Android's messaging objects that request an action from another app component. They can be used for:

1. **Starting an Activity**
2. **Starting a Service**
3. **Delivering a Broadcast**

### Types of Intents

#### Explicit Intents

Specify exactly which component should handle the intent:

```kotlin
// "Hey, open the Settings activity in MY app"
val intent = Intent(this, SettingsActivity::class.java)
startActivity(intent)
```

#### Implicit Intents

Don't specify a specific component; let the system find one that can handle it:

```kotlin
// "Hey, open a URL" - user might see chooser to pick Chrome, Firefox, etc.
val intent = Intent(Intent.ACTION_VIEW).apply {
    data = Uri.parse("https://example.com")
}
startActivity(intent)

// "Hey, send an email" - opens email app with pre-filled fields
val intent = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_EMAIL, arrayOf("support@example.com"))
    putExtra(Intent.EXTRA_SUBJECT, "Help needed")
    putExtra(Intent.EXTRA_TEXT, "Body of email...")
}
startActivity(Intent.createChooser(intent, "Send email via..."))
```

### AIDL: Advanced IPC

For direct, method-call style communication between processes (like RPC - Remote Procedure Call), Android uses **AIDL** (Android Interface Definition Language).

AIDL is more complex and typically used when:
- You need to make synchronous calls between processes
- You're building a library that will be used by other apps
- You need to handle multiple concurrent connections

Most apps don't need AIDL - Intents cover 95% of inter-app communication needs.

**When you'd use AIDL**:
- A music app exposing its playback controls to other apps
- A camera app providing access to its functions
- Complex client-server scenarios where you need tight integration

### Content Providers: Data Sharing

While not strictly IPC, **Content Providers** are a key part of how apps share structured data. They provide a consistent interface for reading and writing data:

```kotlin
// Accessing contacts (with permission)
val cursor = contentResolver.query(
    ContactsContract.Contacts.CONTENT_URI,
    arrayOf(ContactsContract.Contacts.DISPLAY_NAME),
    null, null, null
)
```

Examples of built-in Content Providers:
- Contacts
- Calendar
- Media Store (photos, music, videos)
- Settings

---

## 8. Android Manifest

### The App's Declaration File

Every Android app must have an `AndroidManifest.xml` file in its root directory. This file tells the system everything it needs to know about your app.

Think of the manifest as your app's passport - it declares:

1. **App Components**: All the Activities, Services, BroadcastReceivers, and Content Providers your app uses
2. **Permissions**: What system capabilities your app needs (internet, camera, location, etc.)
3. **App Metadata**: Version, icon, name, required hardware features
4. **Entry Points**: How other apps and the system can launch your app's components

### Manifest Structure

Here's a comprehensive example:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.myapp"
    android:versionCode="15"
    android:versionName="2.3.1">

    <!-- PERMISSIONS - What your app is allowed to do -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    
    <!-- OPTIONAL hardware features -->
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />

    <!-- APPLICATION - App configuration and components -->
    <application
        android:name=".MyApplication"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <!-- ACTIVITIES -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <!-- This is an entry point - can be launched from home screen -->
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".SettingsActivity"
            android:exported="false" />
            <!-- Not exported = can't be launched by other apps -->

        <!-- SERVICES -->
        <service
            android:name=".BackgroundSyncService"
            android:enabled="true"
            android:exported="false" />

        <!-- BROADCAST RECEIVERS -->
        <receiver
            android:name=".BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>

        <!-- CONTENT PROVIDERS -->
        <provider
            android:name=".MyContentProvider"
            android:authorities="com.example.myapp.provider"
            android:enabled="true"
            android:exported="true" />

    </application>
</manifest>
```

### Why Each Section Matters

#### Permissions

In web development, browsers ask for permissions like "Allow notifications" or "Access camera." Android's permission system works similarly:

- Users see permissions when installing from Play Store
- On Android 6.0+, dangerous permissions are requested at runtime
- Users can revoke permissions anytime in Settings

#### Exported Components

The `android:exported="true"` attribute is crucial for security:
- `exported="true"`: Other apps can launch this component
- `exported="false"`: Only your app can use this component

For components with intent filters (like the MAIN/LAUNCHER activity), `exported` defaults to `true`. For all others, it defaults to `false`.

#### Launch Mode

Activities can have different launch modes that affect how they're created and reused:

```xml
<activity
    android:name=".MainActivity"
    android:launchMode="singleTop" />
```

We'll cover launch modes more in the Task and Back Stack section.

---

## 9. App Lifecycle

### The Activity Lifecycle

Understanding lifecycle is critical because it tells you WHEN to do things. In web development, you have events like `DOMContentLoaded`, `window.onload`, `beforeunload`. Android Activities have similar lifecycle events.

The lifecycle exists because:
1. Users switch between apps constantly
2. The system may kill background apps to free memory
3. Your app needs to save/restore state appropriately

### Lifecycle States and Methods

```
            ┌──────────────┐
            │ onCreate()   │ ← First time activity is created
            └──────┬───────┘
                   │
            ┌──────▼───────┐
            │ onStart()    │ ← Activity becoming visible
            └──────┬───────┘
                   │
            ┌──────▼───────┐
            │ onResume()   │ ← Activity in foreground, user can interact
            └──────┬───────┘
                   │
         ┌─────────▼─────────┐
         │   APP IS RUNNING   │ ← "Active" state
         │   (user sees UI)   │
         └─────────┬─────────┘
                   │
            ┌──────▼───────┐
            │ onPause()   │ ← User leaving (but might come back)
            └──────┬───────┘
                   │
            ┌──────▼───────┐
            │ onStop()    │ ← Activity no longer visible
            └──────┬───────┘
                   │
                   │ Either:
                   │ 1. onRestart() → onStart() → onResume()
                   │ 2. onDestroy() → Activity destroyed
                   │
            ┌──────▼───────┐
            │ onDestroy()  │ ← Activity being destroyed
            └──────────────┘
```

### What Each Method Does

#### onCreate()

Called when the activity is first created. This is where you:
- Initialize your activity
- Set up your UI with `setContentView()`
- Bind to data sources
- Set up click listeners

```kotlin
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    
    // This is like document.addEventListener('DOMContentLoaded', ...)
    setContentView(R.layout.activity_main)
    
    // Find views
    val nameInput = findViewById<EditText>(R.id.name_input)
    val submitBtn = findViewById<Button>(R.id.submit_button)
    
    // Restore state if any (like localStorage data)
    savedInstanceState?.let {
        val previousName = it.getString("name", "")
        nameInput.setText(previousName)
    }
    
    // Set up listeners
    submitBtn.setOnClickListener { handleSubmit() }
}
```

#### onStart()

Called when the activity becomes visible. The activity is about to become interactive. Good for:
- Starting animations
- Registering receivers that need to listen while visible
- Updating UI elements that might have changed while stopped

#### onResume()

Called when the activity is in the foreground and ready to interact. The user can now tap, scroll, type. Good for:
- Starting camera preview
- Resuming animations
- Acquiring exclusive resources (like GPS)
- Starting location updates

#### onPause()

Called when the activity is partially visible (another activity is in the foreground but this one is still visible underneath). The activity might not receive touch events. Good for:
- Pausing animations
- Stopping camera preview
- Saving draft data
- Releasing exclusive resources

```kotlin
override fun onPause() {
    super.onPause()
    // This is like the user switching to another tab
    // Save what you need quickly
}
```

#### onStop()

Called when the activity is no longer visible at all. The activity might be killed by the system in this state. Good for:
- Stopping network requests
- Saving to database
- Releasing large resources

```kotlin
override fun onStop() {
    super.onStop()
    // The user can't see us anymore
    // Save important state
}
```

#### onDestroy()

Called before the activity is destroyed. This happens when:
- You call `finish()`
- The user presses back button
- The system needs to reclaim memory

```kotlin
override fun onDestroy() {
    super.onDestroy()
    // Clean up anything you created in onCreate
    // Like unregistering listeners, closing database connections
}
```

### Saving and Restoring State

Android can kill your app at any time when it's in the background. Your app must handle saving state so it can restore itself if the user returns.

**Two types of state:**

1. **View State** (automatic): The system saves the state of views with IDs (text in EditText, scroll position in ScrollView, etc.)

2. **Instance State** (manual): Your custom data that you need to preserve:

```kotlin
// Saving state when activity is about to be destroyed
override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    
    // Save whatever you need to restore
    outState.putString("name", nameInput.text.toString())
    outState.putInt("count", currentCount)
    outState.putBoolean("isLoading", isLoading)
}

// Restoring state when activity is recreated
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    
    savedInstanceState?.let {
        val savedName = it.getString("name", "")
        val savedCount = it.getInt("count", 0)
        val wasLoading = it.getBoolean("isLoading", false)
        
        // Restore your UI state
    }
}
```

**Web developer analogy**: This is like saving state to localStorage when the `visibilitychange` event fires, and reading it back when the page loads.

### Process Death

Here's the scary part: Android can KILL your app's process while it's in the background. When the user returns, Android will recreate the Activity by calling `onCreate()` again. If you didn't save state properly, the user will see the activity in its initial state (like if you refreshed a webpage and lost form data).

This is why proper state management is crucial.

---

## 10. Task and Back Stack

### How Activities Are Organized

When the user navigates through your app, Activities are arranged in a **task** with a **back stack** (also called the back stack).

### The Stack Metaphor

Think of a stack like a stack of plates:
- You can only add to the top
- You can only remove from the top
- The last thing you put on is the first thing you take off (LIFO)

### How It Works

```
User taps home icon to open App A
─────────────────────────────────
Stack: [Home Activity]

User taps a button in App A that opens Screen B
─────────────────────────────────
Stack: [Home Activity] → [Screen B Activity]

User taps a button in Screen B that opens Screen C
─────────────────────────────────
Stack: [Home Activity] → [Screen B Activity] → [Screen C Activity]

User presses BACK button
─────────────────────────────────
Stack: [Home Activity] → [Screen B Activity] (Screen C is destroyed)

User presses BACK button again
─────────────────────────────────
Stack: [Home Activity] (Screen B is destroyed)

User presses BACK button again
─────────────────────────────────
Stack: [] (user goes back to home screen)
```

### Task Affinity

Each app has a **task affinity** - a string that identifies which task an Activity belongs to. By default, all Activities in your app have the same affinity and belong to the same task.

But sometimes you want different behavior:

**Scenario**: Your app has a "Rate this app" Activity that can be launched from many places. You might want it to always open in a new task so it doesn't interfere with your app's navigation.

```xml
<activity
    android:name=".RateActivity"
    android:taskAffinity="com.example.myapp.rate"
    android:launchMode="singleTask" />
```

### Launch Modes

Launch modes control how Activities are added to the back stack:

#### 1. standard (default)

Creates a new instance of the activity every time it's launched.

```
Stack: [A] → [B] → [C]
        User launches C again
Stack: [A] → [B] → [C] → [C] (new instance)
```

**Web developer analogy**: Like opening a link in a new tab every time.

#### 2. singleTop

If the activity is already at the top of the stack, reuse it (call `onNewIntent()` instead of creating new instance).

```
Stack: [A] → [B] → [C]
        User launches C again (singleTop)
Stack: [A] → [B] → [C] (same instance, onNewIntent() called)
```

**Use case**: Great for activities that can be opened multiple times but you don't want duplicates in the back stack (like a social media feed).

#### 3. singleTask

The activity runs in its own task. If an instance already exists elsewhere in the stack, it's brought to front and activities above it are destroyed.

```
Task 1: [A] → [B] → [C]
        User launches D (singleTask)
Task 1: [A] → [B] → [D] (C is destroyed)
```

**Use case**: Activities that should only have one instance (like a main dashboard).

#### 4. singleInstance

Like singleTask, but the activity is the ONLY activity in that task. Other apps can launch this activity and get their own task.

**Use case**: Launcher/home screen replacement apps (like Android's home screen itself).

### Intent Flags

Instead of specifying launchMode in the manifest, you can control behavior dynamically with Intent flags:

```kotlin
// Start activity in a new task
val intent = Intent(this, SomeActivity::class.java)
intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
startActivity(intent)

// Clear back stack and start fresh
val intent = Intent(this, MainActivity::class.java)
intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
startActivity(intent)

// Start activity, clear everything above it
val intent = Intent(this, HomeActivity::class.java)
intent.flags = Intent.FLAG_ACTIVITY_CLEAR_TOP
startActivity(intent)
```

### Back Navigation Behavior

The system BACK button typically:
1. Finishes the current Activity (calls `onDestroy()`)
2. Shows the previous Activity in the stack
3. If stack is empty, returns to home screen

**UP Navigation** (the triangle icon in the action bar) is different:
- Goes to the logical parent of the current Activity
- Can be customized in your app to provide custom navigation flows

```xml
<!-- In AndroidManifest.xml, specify parent activity -->
<activity
    android:name=".ChildActivity"
    android:parentActivityName=".ParentActivity" />
```

### Practical Example

Here's a complete navigation scenario:

```kotlin
// 1. User opens app → MainActivity (home)
startActivity(Intent(this, MainActivity::class.java))

// Stack: [MainActivity]

// 2. User taps "Compose" → ComposeActivity
startActivity(Intent(this, ComposeActivity::class.java))

// Stack: [MainActivity] → [ComposeActivity]

// 3. User taps "Preview" → PreviewActivity  
startActivity(Intent(this, PreviewActivity::class.java))

// Stack: [MainActivity] → [ComposeActivity] → [PreviewActivity]

// 4. User presses BACK → PreviewActivity destroyed
// (implicitly called by system)

// Stack: [MainActivity] → [ComposeActivity]

// 5. User presses BACK → ComposeActivity destroyed

// Stack: [MainActivity]

// 6. User presses BACK → Returns to home screen

// Stack: []
```

### The "Don't Keep Activities" Developer Option

During development, you can enable "Don't Keep Activities" in Developer Options. This forces Android to destroy activities immediately when you leave them - simulating what happens when the system is low on memory.

This is a crucial testing mode because it exposes bugs where your app doesn't properly save/restore state.

---

## Conclusion

Congratulations! You've covered the fundamental concepts of Android development. Here's a quick summary of what you learned:

1. **Android OS**: A Linux-based mobile operating system with process isolation at its core
2. **Architecture Layers**: From kernel to your app code, each layer builds on the previous
3. **Processes**: Each app runs in isolation with its own PID and user ID
4. **Activities**: Individual screens with UI - the building blocks of Android navigation
5. **Services**: Background work that survives navigation away from your app
6. **BroadcastReceivers**: Listen for system-wide events like battery low or boot complete
7. **IPC**: Intents are the primary way components (and apps) communicate
8. **Manifest**: Your app's declaration file telling the system what it contains and needs
9. **Lifecycle**: Understanding when activities are created, paused, stopped, or destroyed
10. **Task/Back Stack**: How Android organizes activity navigation

As a web developer, you've now learned the Android equivalent of:
- HTML pages → Activities
- Browser tabs → Processes  
- Service Workers → Services
- Browser events → BroadcastReceivers
- localStorage/sessionStorage → SavedInstanceState/Bundle
- Links between pages → Intents

With these fundamentals, you're ready to dive deeper into Android development and start building real applications. The next steps would be to:

1. Set up Android Studio and create your first project
2. Learn about Kotlin syntax (similar to JavaScript but statically typed)
3. Explore the Android UI toolkit (Jetpack Compose or traditional Views)
4. Build a simple multi-screen app with proper navigation

Happy coding!
