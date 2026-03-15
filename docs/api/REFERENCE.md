# API Reference

## Overview

This document covers all public APIs in Private Jarvis - the TypeScript interfaces, React hooks, and native module bridges.

---

## Contracts Package APIs

### AIProvider Interface

```typescript
interface AIProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  chat(messages: ConversationTurn[]): Promise<ChatResponse>;
  streamChat(messages: ConversationTurn[], onChunk: (chunk: string) => void): Promise<void>;
  embed(text: string): Promise<number[]>;
  getModels(): Promise<ModelDescriptor[]>;
}
```

**Usage**:
```typescript
const provider = new MockAIProvider();

// Check availability
const available = await provider.isAvailable();

// Get models
const models = await provider.getModels();

// Non-streaming chat
const response = await provider.chat([
  { id: '1', role: 'user', content: 'Hello', timestamp: Date.now() }
]);

// Streaming chat
await provider.streamChat(messages, (chunk) => {
  console.log('Token:', chunk);
});
```

---

### SpeechProvider Interface

```typescript
interface SpeechProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  startListening(): Promise<void>;
  stopListening(): Promise<string>;
  onTranscript(callback: (text: string, isFinal: boolean) => void): void;
  speak(text: string): Promise<void>;
  stopSpeaking(): Promise<void>;
  isSpeaking(): Promise<boolean>;
  supportsContinuousListening(): boolean;
  supportsInterruption(): boolean;
}
```

**Usage**:
```typescript
const speech = new MockSpeechProvider();

// Set up transcript callback
speech.onTranscript((text, isFinal) => {
  if (isFinal) {
    console.log('Final transcript:', text);
  } else {
    console.log('Partial:', text);
  }
});

// Start listening
await speech.startListening();

// Stop and get result
const transcript = await speech.stopListening();

// Speak response
await speech.speak('Hello, how can I help you?');

// Check if speaking
const speaking = await speech.isSpeaking();
```

---

### ToolDefinition Interface

```typescript
interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  inputSchema: object;
  outputSchema: object;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresConfirmation: boolean;
  category: string;
}
```

---

### ExecutionReceipt Interface

```typescript
interface ExecutionReceipt {
  id: string;
  toolId: string;
  status: 'success' | 'failure' | 'cancelled';
  input: object;
  output?: object;
  error?: string;
  timestamp: number;
  duration: number;
}
```

---

## Assistant-Core Package APIs

### SessionManager Class

```typescript
class SessionManager {
  // Getters
  getState(): VoiceSessionState;
  getSessionId(): string | null;
  getEvents(): SessionEvent[];
  getTranscript(): string;
  getPartialTranscript(): string;
  getActivationSource(): ActivationSource | undefined;
  getSessionDuration(): number;
  
  // State changes
  startSession(source: ActivationSource): Promise<void>;
  endSession(): Promise<void>;
  
  // Transcript
  setPartialTranscript(text: string): void;
  setFinalTranscript(text: string): void;
  
  // Flow control
  startThinking(): Promise<void>;
  startSpeaking(): Promise<void>;
  requestConfirmation(action: ActionPlan): Promise<void>;
  startExecuting(): Promise<void>;
  interrupt(): Promise<void>;
  fail(error: string): Promise<void>;
  retry(): Promise<void>;
  
  // Guards
  canInterrupt(): boolean;
  canConfirm(): boolean;
  canRetry(): boolean;
  
  // Events
  onStateChange(callback: (state: VoiceSessionState, event?: SessionEvent) => void): () => void;
}
```

---

### ToolRegistry Class

```typescript
class ToolRegistry {
  register(definition: ToolDefinition, executor: ToolExecutor): void;
  getTool(id: string): ToolDefinition | undefined;
  getAllTools(): ToolDefinition[];
  getToolsByCategory(category: string): ToolDefinition[];
  execute(toolId: string, args: Record<string, any>): Promise<ExecutionReceipt>;
  validateArgs(toolId: string, args: Record<string, any>): boolean;
}
```

---

### PrivacyManager Class

```typescript
class PrivacyManager {
  initialize(): Promise<void>;
  getSettings(): PrivacySettings;
  updateSettings(updates: Partial<PrivacySettings>): Promise<void>;
  enablePrivacyMode(): Promise<void>;
  disablePrivacyMode(): Promise<void>;
  isPrivacyModeEnabled(): boolean;
  getDataSummary(): Promise<DataSummary>;
  exportAllData(): Promise<string>;
  deleteAllData(): Promise<void>;
}
```

---

### MemoryStore Class

```typescript
class MemoryStore {
  initialize(): Promise<void>;
  add(memory: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryRecord>;
  get(id: string): Promise<MemoryRecord | undefined>;
  getByType(type: MemoryRecordType): Promise<MemoryRecord[]>;
  search(query: string): Promise<MemoryRecord[]>;
  update(id: string, updates: Partial<MemoryRecord>): Promise<MemoryRecord | undefined>;
  delete(id: string): Promise<boolean>;
  clear(): Promise<void>;
  getStructuredMemory(): Promise<StructuredMemory>;
  rememberFact(key: string, value: string): Promise<void>;
  rememberPreference(key: string, value: string): Promise<void>;
}
```

---

## Config Package APIs

### Feature Flags

```typescript
getFeatureFlags(): Readonly<typeof FEATURE_FLAGS>;
setFeatureFlag<K extends keyof typeof FEATURE_FLAGS>(flag: K, value: boolean): void;
resetFeatureFlags(): void;
```

### Platform

```typescript
getPlatform(): 'android' | 'ios';
isAndroid(): boolean;
isIOS(): boolean;
```

### Capabilities

```typescript
getAndroidDefaults(): CapabilityMatrix;
getIOSDefaults(): CapabilityMatrix;
getCapabilitiesForPlatform(platform: 'android' | 'ios'): CapabilityMatrix;
isCapabilityEnabled(capabilities: CapabilityMatrix, flag: keyof CapabilityMatrix): boolean;
```

### Runtime Config

```typescript
getRuntimeConfig(): AssistantRuntimeConfig;
updateRuntimeConfig(updates: Partial<AssistantRuntimeConfig>): void;
validateConfig(config: AssistantRuntimeConfig): boolean;
```

---

## UI Package APIs

### Theme Hook

```typescript
const theme = useTheme();
// theme.colors
// theme.typography
// theme.spacing
// theme.radii
// theme.elevation
// theme.motion
```

### Components

```typescript
// Voice State Indicator
<VoiceStateIndicator state="listening" />

// Transcript View
<TranscriptView 
  transcript="Hello world"
  partialTranscript="Hello"
  isActive={true}
/>

// Mic Button
<MicButton 
  state={voiceState}
  onPress={() => {}}
  onCancel={() => {}}
/>

// Confirmation Card
<ConfirmationCard
  title="Create Reminder"
  description="Create a reminder for tomorrow at 9am"
  riskLevel="medium"
  onConfirm={() => {}}
  onCancel={() => {}}
/>

// Capability Warning
<CapabilityWarning
  feature="Wake Word"
  reason="Not available on iOS"
/>

// Model Badge
<ModelBadge 
  name="Llama 2 7B"
  provider="Ollama"
  isLocal={true}
/>

// Assistant Sheet
<AssistantSheet
  isOpen={true}
  voiceState="listening"
  transcript="Hello"
  partialTranscript=""
  onMicPress={() => {}}
  onCancel={() => {}}
/>
```

---

## Native Module APIs

### LlamaBridge (Android)

```typescript
const { LlamaBridge } = NativeModules;

// Load model
await LlamaBridge.loadModel('/data/local/tmp/llama2.gguf');

// Check if loaded
const loaded = await LlamaBridge.isModelLoaded();

// Generate
const response = await LlamaBridge.generate(prompt, {
  maxTokens: 512,
  temperature: 0.7,
});

// Get model info
const info = await LlamaBridge.getModelInfo();

// Unload
await LlamaBridge.unloadModel();
```

### JarvisSpeech (iOS)

```typescript
const { JarvisSpeech } = NativeModules;

// Request permissions
const perms = await JarvisSpeech.requestPermissions();

// Start listening
await JarvisSpeech.startListening();

// Stop listening
const transcript = await JarvisSpeech.stopListening();

// Speak
await JarvisSpeech.speak('Hello world');

// Stop speaking
await JarvisSpeech.stopSpeaking();

// Check if speaking
const speaking = await JarvisSpeech.isSpeaking();

// Events (use NativeEventEmitter)
const emitter = new NativeEventEmitter(JarvisSpeech);
emitter.addListener('onTranscript', (event) => {
  console.log(event.text, event.isFinal);
});
```

### JarvisKeychain (iOS)

```typescript
const { JarvisKeychain } = NativeModules;

// Set value
JarvisKeychain.set('apiKey', 'secret123');

// Get value
const value = JarvisKeychain.get('apiKey');

// Delete
JarvisKeychain.delete('apiKey');

// Clear all
JarvisKeychain.clear();
```

---

## Event Types

### Session Events

```typescript
interface SessionEvent {
  type: 'session_start' | 'listening_start' | 'transcript_final' | 
        'thinking_start' | 'speaking_start' | 'confirmation_request' |
        'execution_start' | 'interrupted' | 'error' | 'session_end';
  timestamp: number;
  data?: any;
}
```

### Transcript Events

```typescript
interface TranscriptEvent {
  text: string;
  isFinal: boolean;
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| NOT_LOADED | Model not loaded |
| LOAD_ERROR | Failed to load model |
| GENERATE_ERROR | Generation failed |
| NOT_AVAILABLE | Provider not available |
| ALREADY_LISTENING | Already in listening state |
| SPEECH_ERROR | Speech recognition failed |
| PERMISSION_DENIED | Permission not granted |
| NETWORK_ERROR | Network request failed |
| TIMEOUT | Request timed out |
