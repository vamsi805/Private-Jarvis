# iOS Implementation - Detailed Documentation

## Overview

Private Jarvis on iOS uses Apple's App Intents, Siri, and Shortcuts frameworks to provide voice assistant functionality. Due to iOS's restrictions, some Android features (like assistant role) are not available, but iOS offers tight integration with Siri and Shortcuts.

## Location
```
apps/mobile/ios/
├── LocalPods/
│   ├── JarvisSpeech/           # Speech recognition & TTS
│   │   ├── JarvisSpeech.swift
│   │   ├── JarvisSpeechBridge.m
│   │   └── JarvisSpeech.podspec
│   └── JarvisKeychain/         # Secure storage
│       ├── JarvisKeychain.swift
│       ├── JarvisKeychainBridge.m
│       └── JarvisKeychain.podspec
└── JarvisIntents/              # App Intents
    └── JarvisIntents.swift
```

---

## JarvisSpeech - Speech Recognition & TTS

### Purpose
Native Swift module for speech-to-text (using iOS Speech framework) and text-to-speech (using AVFoundation).

### Class Declaration
```swift
@objc(JarvisSpeech)
class JarvisSpeech: RCTEventEmitter {
    
    private var speechRecognizer: SFSpeechRecognizer?
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    private let audioEngine = AVAudioEngine()
    private var isListening = false
}
```

### Key Methods

#### `requestPermissions(resolve, reject)`
Requests speech recognition and microphone permissions.

```swift
@objc func requestPermissions(_ resolve: @escaping RCTPromiseResolveBlock, 
                              reject: @escaping RCTPromiseRejectBlock) {
    // Request speech recognition authorization
    SFSpeechRecognizer.requestAuthorization { status in
        resolve(["speech": status == .authorized])
    }
    
    // Request microphone access
    AVAudioSession.sharedInstance().requestRecordPermission { granted in
        // Already resolved above
    }
}
```

#### `startListening(resolve, reject)`
Starts speech recognition.

```swift
@objc func startListening(_ resolve: @escaping RCTPromiseResolveBlock, 
                          reject: @escaping RCTPromiseRejectBlock) {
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
```

#### `startRecognition()` - Internal
Sets up audio session and starts recognition.

```swift
private func startRecognition() throws {
    // Cancel any existing task
    recognitionTask?.cancel()
    recognitionTask = nil
    
    // Configure audio session
    let audioSession = AVAudioSession.sharedInstance()
    try audioSession.setCategory(.record, mode: .measurement, options: .duckOthers)
    try audioSession.setActive(true, options: .notifyOthersOnDeactivation)
    
    // Create recognition request
    recognitionRequest = SFSpeechAudioBufferRecognitionRequest()
    
    // Enable partial results
    recognitionRequest?.shouldReportPartialResults = true
    
    // Get input node
    let inputNode = audioEngine.inputNode
    
    // Start recognition task
    recognitionTask = speechRecognizer?.recognitionTask(with: recognitionRequest!) { [weak self] result, error in
        guard let self = self else { return }
        
        if let result = result {
            let transcript = result.bestTranscription.formattedString
            let isFinal = result.isFinal
            
            // Send transcript event to JS
            self.sendEvent(withName: "onTranscript", body: [
                "text": transcript,
                "isFinal": isFinal
            ])
        }
        
        if error != nil || isFinal {
            self.audioEngine.stop()
            inputNode.removeTap(onBus: 0)
            
            if let error = error {
                self.sendEvent(withName: "onError", body: ["error": error.localizedDescription])
            }
            
            self.sendEvent(withName: "onSpeechEnd", body: nil)
        }
    }
    
    // Install tap on input node to capture audio
    let recordingFormat = inputNode.outputFormat(forBus: 0)
    inputNode.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { [weak self] buffer, _ in
        self?.recognitionRequest?.append(buffer)
    }
    
    // Start audio engine
    audioEngine.prepare()
    try audioEngine.start()
}
```

#### `stopListening(resolve, reject)`
Stops speech recognition.

```swift
@objc func stopListening(_ resolve: @escaping RCTPromiseResolveBlock, 
                         reject: @escaping RCTPromiseRejectBlock) {
    audioEngine.stop()
    audioEngine.inputNode.removeTap(onBus: 0)
    recognitionRequest?.endAudio()
    recognitionTask?.cancel()
    
    recognitionRequest = nil
    recognitionTask = nil
    isListening = false
    
    resolve(true)
}
```

#### `speak(text, resolve, reject)`
Text-to-speech using AVSpeechSynthesizer.

```swift
@objc func speak(_ text: String, 
                  resolve: @escaping RCTPromiseResolveBlock, 
                  reject: @escaping RCTPromiseRejectBlock) {
    // Create utterance
    let utterance = AVSpeechUtterance(string: text)
    utterance.voice = AVSpeechSynthesisVoice(language: "en-US")
    utterance.rate = AVSpeechUtteranceDefaultSpeechRate
    
    // Speak
    let synthesizer = AVSpeechSynthesizer()
    synthesizer.speak(utterance)
    
    resolve(true)
}
```

#### `stopSpeaking(resolve, reject)`
Stops current TTS.

```swift
@objc func stopSpeaking(_ resolve: @escaping RCTPromiseResolveBlock, 
                        reject: @escaping RCTPromiseRejectBlock) {
    AVSpeechSynthesizer().stopSpeaking(at: .immediate)
    resolve(true)
}
```

### Objective-C Bridge

```objc
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(JarvisSpeech, RCTEventEmitter)

RCT_EXTERN_METHOD(requestPermissions:(RCTPromiseResolveBlock)resolve 
                               reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(startListening:(RCTPromiseResolveBlock)resolve 
                               reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(stopListening:(RCTPromiseResolveBlock)resolve 
                              reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(speak:(NSString *)text 
                  resolve:(RCTPromiseResolveBlock)resolve 
                  reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(stopSpeaking:(RCTPromiseResolveBlock)resolve 
                            reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isSpeaking:(RCTPromiseResolveBlock)resolve 
                            reject:(RCTPromiseRejectBlock)reject)

@end
```

---

## JarvisKeychain - Secure Storage

### Purpose
Provides secure storage using iOS Keychain for sensitive data.

### Class Declaration
```swift
@objc(JarvisKeychain)
class JarvisKeychain: NSObject
```

### Key Methods

#### `set(value, forKey)`
Stores a value in Keychain.

```swift
@objc static func set(_ value: String, forKey key: String) -> Bool {
    guard let data = value.data(using: .utf8) else { return false }
    
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrAccount as String: key,
        kSecValueData as String: data
    ]
    
    // Delete existing
    SecItemDelete(query as CFDictionary)
    
    // Add new
    let status = SecItemAdd(query as CFDictionary, nil)
    return status == errSecSuccess
}
```

#### `get(key)`
Retrieves a value from Keychain.

```swift
@objc static func get(_ key: String) -> String? {
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrAccount as String: key,
        kSecReturnData as String: true,
        kSecMatchLimit as String: kSecMatchLimitOne
    ]
    
    var result: AnyObject?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    
    guard status == errSecSuccess,
          let data = result as? Data,
          let value = String(data: data, encoding: .utf8) else {
        return nil
    }
    
    return value
}
```

#### `delete(key)`
Removes a value from Keychain.

```swift
@objc static func delete(_ key: String) -> Bool {
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrAccount as String: key
    ]
    
    let status = SecItemDelete(query as CFDictionary)
    return status == errSecSuccess || status == errSecItemNotFound
}
```

#### `clear()`
Removes all Keychain items for this app.

```swift
@objc static func clear() -> Bool {
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword
    ]
    
    let status = SecItemDelete(query as CFDictionary)
    return status == errSecSuccess || status == errSecItemNotFound
}
```

---

## JarvisIntents - App Intents & Shortcuts

### Purpose
Defines iOS App Intents and Shortcuts for Siri integration.

### ActivateAssistantIntent

```swift
struct ActivateAssistantIntent: AppIntent {
    static var title: LocalizedStringResource = "Activate Jarvis"
    static var description = IntentDescription("Activate the Jarvis assistant")
    
    func perform() async throws -> some IntentResult {
        // Post notification to open assistant
        await MainActor.run {
            NotificationCenter.default.post(
                name: NSNotification.Name("OpenJarvisAssistant"),
                object: nil,
                userInfo: ["source": "app_intent"]
            )
        }
        
        return .result()
    }
}
```

### QueryNotesIntent

```swift
struct QueryNotesIntent: AppIntent {
    static var title: LocalizedStringResource = "Query Notes"
    static var description = IntentDescription("Search through your notes")
    
    @Parameter(title: "Query")
    var query: String
    
    func perform() async throws -> some IntentResult & ReturnsValue<[String]> {
        // Search notes
        let results = ["Sample note 1", "Sample note 2"]
        return .result(value: results)
    }
}
```

### CreateReminderIntent

```swift
struct CreateReminderIntent: AppIntent {
    static var title: LocalizedStringResource = "Create Reminder"
    static var description = IntentDescription("Create a reminder")
    
    @Parameter(title: "Title")
    var title: String
    
    @Parameter(title: "Time", default: nil)
    var time: Date?
    
    func perform() async throws -> some IntentResult {
        // Create reminder
        return .result()
    }
}
```

### JarvisShortcuts - App Shortcuts Provider

```swift
struct JarvisShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        // Activate Assistant shortcut
        AppShortcut(
            intent: ActivateAssistantIntent(),
            phrases: [
                "Ask \(.applicationName) to help",
                "Open \(.applicationName)"
            ],
            shortTitle: "Activate Jarvis",
            systemImageName: "waveform"
        )
        
        // Query Notes shortcut
        AppShortcut(
            intent: QueryNotesIntent(),
            phrases: [
                "Search notes in \(.applicationName)",
                "Find notes with \(.applicationName)"
            ],
            shortTitle: "Query Notes",
            systemImageName: "note.text"
        )
    }
}
```

### Usage

Users can access these shortcuts via:
1. **Siri**: "Hey Siri, ask Jarvis to help"
2. **Shortcuts App**: Add to custom shortcuts
3. **Home Screen**: Add to Home Screen widgets

---

## iOSShortcutsService - TypeScript Bridge

### Purpose
TypeScript interface for interacting with iOS Shortcuts.

```typescript
import { NativeModules, Platform } from 'react-native';

const { JarvisShortcuts } = NativeModules;

export class iOSShortcutsService {
    
    static isAvailable(): boolean {
        return Platform.OS === 'ios';
    }
    
    static async getShortcuts(): Promise<ShortcutDescriptor[]> {
        if (!this.isAvailable()) return [];
        
        // Return registered shortcuts
        return [
            { id: 'activate', title: 'Activate Jarvis', phrase: 'Ask Jarvis to help' },
            { id: 'notes', title: 'Search Notes', phrase: 'Search notes in Jarvis' },
        ];
    }
    
    static async invokeShortcut(id: string): Promise<boolean> {
        if (!this.isAvailable()) return false;
        
        try {
            await NativeModules.ShortcutsBridge.invokeShortcut(id);
            return true;
        } catch {
            return false;
        }
    }
}
```

---

## Pod Configuration

### Podfile

```ruby
# Add local pods
pod 'JarvisSpeech', :path => './LocalPods/JarvisSpeech'
pod 'JarvisKeychain', :path => './LocalPods/JarvisKeychain'
```

### JarvisSpeech.podspec

```ruby
Pod::Spec.new do |s|
  s.name         = "JarvisSpeech"
  s.version      = "0.1.0"
  s.summary      = "iOS Speech recognition and TTS for Jarvis"
  s.homepage     = "https://github.com/private-jarvis"
  s.license      = "MIT"
  s.author       = { "Private Jarvis" => "dev@privatejarvis.app" }
  s.platform     = :ios, "14.0"
  s.source       = { :path => "." }
  s.source_files = "*.{swift,m,h}"
  s.dependency "React-Core"
  s.frameworks   = "Speech", "AVFoundation"
end
```

---

## iOS vs Android Feature Comparison

| Feature | Android | iOS | Notes |
|---------|---------|-----|-------|
| Assistant Role | ✅ | ❌ | iOS doesn't have this |
| VoiceInteractionService | ✅ | ❌ | iOS uses Siri |
| Push-to-Talk | ✅ | ✅ | Same on both |
| Wake Word | ✅ (Phase 8) | ✅ (Phase 9) | |
| Quick Settings Tile | ✅ | ❌ | iOS doesn't have |
| App Intents | ❌ | ✅ | iOS exclusive |
| Siri Integration | ❌ | ✅ | iOS exclusive |
| Shortcuts | ❌ | ✅ | iOS exclusive |
| Local AI (llama.cpp) | ✅ | ❌ | Future phase |
| Keychain | ✅ (MMKV) | ✅ | Native |

---

## Required iOS Capabilities

### Info.plist Entries

```xml
<!-- Microphone -->
<key>NSMicrophoneUsageDescription</key>
<string>Jarvis needs microphone access for voice commands</string>

<!-- Speech Recognition -->
<key>NSSpeechRecognitionUsageDescription</key>
<string>Jarvis uses speech recognition to understand your voice commands</string>

<!-- Siri -->
<key>NSUserActivityTypes</key>
<array>
    <string>ActivateAssistantIntent</string>
    <string>QueryNotesIntent</string>
    <string>CreateReminderIntent</string>
</array>
```

---

## Notes

- iOS uses SFSpeechRecognizer for speech-to-text (requires iOS 10+)
- TTS uses AVSpeechSynthesizer (built into iOS)
- App Intents require iOS 16+
- Shortcuts work on iOS 12+
- The Action Button on iPhone 15 Pro can trigger Jarvis via Shortcuts
- No local AI inference on iOS in Phase 1 - uses remote-only mode
