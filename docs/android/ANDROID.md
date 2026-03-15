# Android Implementation - Detailed Documentation

## Overview

Private Jarvis uses Android's system integration APIs to provide a voice assistant experience. This document covers the Android-specific implementations including the assistant role, native modules, and automation features.

## Location
```
apps/mobile/android/app/src/main/java/com/jarvismobile/
├── assistant/                    # Voice interaction
│   ├── VoiceInteractionService.kt
│   ├── VoiceInteractionSessionService.kt
│   └── JarvisAssistantActivity.kt
├── llama/                        # Local AI
│   ├── LlamaBridge.kt
│   └── LlamaBridgePackage.kt
├── tile/                         # Quick Settings
│   └── JarvisTileService.kt
├── notification/                 # Notifications
│   └── JarvisNotificationHelper.kt
├── wakeword/                     # Wake word
│   └── WakeWordService.kt
└── receiver/                     # Broadcast receivers
    ├── NotificationActionReceiver.kt
    └── BootReceiver.kt
```

---

## VoiceInteractionService

### Purpose
Android system service that handles voice assistant invocation. This is the core of the Android assistant role integration.

### Class Declaration
```kotlin
class JarvisVoiceInteractionService : VoiceInteractionService()
```

### Key Methods

#### `onReady()`
Called when the service is ready to handle voice interactions.

```kotlin
override fun onReady(): super.onReady() {
    // Service is now active
    // Can start listening for assistant invocations
}
```

#### `onLaunchVoiceAssistantFromKeyguard()`
Called when user triggers assistant from lock screen.

```kotlin
override fun onLaunchVoiceAssistantFromKeyguard(): Boolean {
    // Open our assistant activity
    startAssistantActivity(null)
    return true // We handled it
}
```

#### `onStartShell()`
Called to determine if we handle voice interactions.

```kotlin
override fun onStartShell(
    intent: Intent?,
    startFlags: Int,
    appInfo: ComponentName?,
    listener: Intent?
): Boolean {
    return true // We want to handle voice
}
```

#### `startAssistantActivity()`
Opens the assistant UI.

```kotlin
private fun startAssistantActivity(extras: Bundle?) {
    val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
        extras?.let { putExtras(it) }
    }
    startActivity(intent)
}
```

### AndroidManifest Configuration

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

---

## VoiceInteractionSessionService

### Purpose
Handles the actual voice interaction session with the user.

### Class Declaration
```kotlin
class VoiceInteractionSessionService : VoiceInteractionSessionService()
```

### JarvisVoiceSession

```kotlin
class JarvisVoiceSession(
    context: Context,
    private val token: IBinder?,
    private val args: Bundle?
) : VoiceInteractionSession(context)
```

### Key Methods

#### `onHandleAssist()`
Called when the user provides assistance data (screen context).

```kotlin
override fun onHandleAssist(
    inputContext: android.os.Bundle?,
    args: android.os.Bundle?
): Boolean {
    // Get the text being edited/viewed
    val text = inputContext?.getCharSequence(
        android.content.ClipDescription.MIMETYPE_TEXT_EDITABLE
    )
    
    // This is where screen context comes in
    Log.d(TAG, "Assist text: $text")
    
    return true
}
```

#### `onGetContentVisibility()`
Determines what content to show during voice session.

```kotlin
override fun onGetContentVisibility(): Int {
    return VISIBILITY_MASK_SHOW // Show UI
}
```

---

## JarvisAssistantActivity

### Purpose
The main assistant UI activity that appears when the assistant is invoked.

### Key Features

```kotlin
class JarvisAssistantActivity : Activity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // 1. Keep screen on
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        
        // 2. Allow showing over lock screen
        window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)
        
        // 3. Initialize React Native
        initializeReact()
    }
    
    private fun initializeReact() {
        // Create ReactRootView
        reactRootView = ReactRootView(this)
        
        // Build ReactInstanceManager
        reactInstanceManager = ReactInstanceManager.builder()
            .setApplication(application)
            .setBundleAssetName("index.android.bundle")
            .setJSMainModulePath("index")
            .addPackages(listOf(MainReactPackage()))
            .setUseDeveloperSupport(false)
            .setInitialLifecycleState(LifecycleState.RESUMED)
            .build()
        
        // Start React
        reactRootView.startReactApplication(
            reactInstanceManager, 
            "JarvisMobile", 
            null
        )
        
        setContentView(reactRootView)
    }
}
```

---

## LlamaBridge

### Purpose
Native module for running local AI inference using llama.cpp.

### Class Declaration
```kotlin
class LlamaBridge(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext)
```

### Key Methods

#### `loadModel(modelPath: String, promise: Promise)`
Loads a GGUF model into memory.

```kotlin
@ReactMethod
fun loadModel(modelPath: String, promise: Promise) {
    scope.launch {
        try {
            // Load via JNI
            System.loadLibrary("llama")
            val result = nativeLoadModel(modelPath)
            
            if (result == 0) {
                modelLoaded = true
                currentModelPath = modelPath
                promise.resolve(true)
            } else {
                promise.reject("LOAD_ERROR", "Failed to load model")
            }
        } catch (e: Exception) {
            promise.reject("LOAD_ERROR", e.message)
        }
    }
}
```

#### `generate(prompt: String, options: ReadableMap, promise: Promise)`
Generates a response (non-streaming).

```kotlin
@ReactMethod
fun generate(prompt: String, options: ReadableMap, promise: Promise) {
    if (!modelLoaded) {
        promise.reject("NOT_LOADED", "No model loaded")
        return
    }
    
    scope.launch {
        try {
            val maxTokens = options.getInt("max_tokens")
            val temperature = options.getDouble("temperature").toFloat()
            
            val result = nativeGenerate(prompt, maxTokens, temperature)
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("GENERATE_ERROR", e.message)
        }
    }
}
```

#### `generateStreaming(prompt: String, options: ReadableMap, eventName: String)`
Generates with token-by-token streaming.

```kotlin
@ReactMethod
fun generateStreaming(prompt: String, options: ReadableMap, eventName: String) {
    if (!modelLoaded) return
    
    scope.launch {
        try {
            // Set up native streaming
            nativeGenerateStreaming(prompt, maxTokens, temperature) { chunk ->
                // Send each token to JS via events
                sendEvent(eventName, Arguments.createMap().apply {
                    putString("token", chunk)
                })
            }
        } catch (e: Exception) {
            sendEvent(eventName, Arguments.createMap().apply {
                putString("error", e.message)
            })
        }
    }
}
```

---

## JarvisTileService

### Purpose
Quick Settings tile for quick assistant access.

### Key Methods

```kotlin
class JarvisTileService : TileService() {
    
    override fun onStartListening() {
        // Update tile to active state
        qsTile?.apply {
            state = Tile.STATE_ACTIVE
            label = "Jarvis"
            updateTile()
        }
    }
    
    override fun onClick() {
        // Open assistant when tile is tapped
        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            putExtra("source", "quick_settings")
        }
        
        // For Android 7+
        startActivityAndCollapse(intent)
    }
}
```

### AndroidManifest

```xml
<service
    android:name=".tile.JarvisTileService"
    android:exported="true"
    android:icon="@mipmap/ic_launcher"
    android:label="Jarvis"
    android:permission="android.permission.BIND_QUICK_SETTINGS_TILE">
    <intent-filter>
        <action android:name="android.service.quicksettings.action.QS_TILE" />
    </intent-filter>
</service>
```

---

## JarvisNotificationHelper

### Purpose
Creates and manages the persistent assistant notification.

```kotlin
class JarvisNotificationHelper(private val context: Context) {
    
    fun showAssistantNotification() {
        // Create intent to open assistant
        val openIntent = Intent(context, JarvisAssistantActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
            putExtra("source", "notification")
        }
        
        val pendingIntent = PendingIntent.getActivity(
            context, 0, openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT
        )
        
        // Build notification
        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("Jarvis")
            .setContentText("Tap to activate")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
        
        // Show
        notificationManager.notify(NOTIFICATION_ID, notification)
    }
}
```

---

## WakeWordService

### Purpose
Foreground service for always-listening wake word detection.

```kotlin
class WakeWordService : Service() {
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Start wake word detection
        startWakeWordDetection()
        return START_STICKY
    }
    
    private fun startWakeWordDetection() {
        // Would initialize:
        // - PocketSphinx
        // - Snowboy
        // - Or use audio analysis
        
        Log.d(TAG, "Wake word detection started")
    }
    
    override fun onWakeWordDetected() {
        // Open assistant when wake word heard
        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            putExtra("source", "wake_word")
        }
        startActivity(intent)
    }
}
```

### Permissions Required

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
```

---

## AutomationHandler (TypeScript)

### Purpose
TypeScript interface for Android automation actions.

```typescript
class AutomationHandler {
    
    async handleAction(action: AutomationAction): Promise<boolean> {
        switch (action.type) {
            case 'open_app':
                return await this.openApp(action.target);
            case 'open_settings':
                return await this.openSettings(action.target);
            case 'send_notification':
                return await this.sendNotification(action.data);
            case 'start_timer':
                return await this.startTimer(action.data);
            default:
                return false;
        }
    }
    
    private async openApp(packageName: string): Promise<boolean> {
        // Use native bridge to launch app
        await NativeModules.AutomationBridge.launchApp(packageName);
        return true;
    }
}
```

---

## Build Flavors

### Gradle Configuration

```groovy
productFlavors {
    privateAlpha {
        dimension "distribution"
        applicationIdSuffix ".alpha"
        
        // Enable all features
        buildConfigField "boolean", "ENABLE_ASSISTANT_ROLE", "true"
        buildConfigField "boolean", "ENABLE_SCREEN_CONTEXT", "true"
        buildConfigField "boolean", "ENABLE_ACCESSIBILITY_EXEC", "true"
        buildConfigField "boolean", "ENABLE_WAKE_WORD", "true"
    }
    
    storeSafe {
        dimension "distribution"
        
        // Disable policy-sensitive features
        buildConfigField "boolean", "ENABLE_ASSISTANT_ROLE", "false"
        buildConfigField "boolean", "ENABLE_SCREEN_CONTEXT", "false"
        buildConfigField "boolean", "ENABLE_ACCESSIBILITY_EXEC", "false"
        buildConfigField "boolean", "ENABLE_WAKE_WORD", "false"
    }
}
```

---

## Notes

- VoiceInteractionService requires the `BIND_VOICE_INTERACTION` permission
- Users must manually enable Jarvis as their assistant in Android settings
- Wake word requires RECORD_AUDIO permission and foreground service
- Quick Settings tile requires the BIND_QUICK_SETTINGS_TILE permission
- The assistant activity uses FLAG_SHOW_WHEN_LOCKED to appear over the lock screen
