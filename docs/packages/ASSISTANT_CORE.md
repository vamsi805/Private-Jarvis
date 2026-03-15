# Assistant-Core Package - Detailed Documentation

## Overview

The `@private-jarvis/assistant-core` package is the brain of Private Jarvis. It handles:
- Voice session state management
- AI provider orchestration
- Tool execution
- Memory management
- Privacy controls
- Automation

## Location
```
packages/assistant-core/src/
├── session/                 # Voice session state machine
│   └── SessionManager.ts
├── providers/              # AI and speech providers
│   ├── MockAIProvider.ts
│   ├── MockSpeechProvider.ts
│   └── AndroidLlamaProvider.ts
├── tools/                  # Tool system
│   ├── ToolRegistry.ts
│   ├── definitions.ts
│   └── executors/
├── memory/                 # Memory stores
│   ├── MemoryStore.ts
│   └── ConversationStore.ts
├── storage/               # Secure storage
│   └── SecureStorage.ts
├── privacy/               # Privacy management
│   └── PrivacyManager.ts
├── automation/            # Automation handlers
│   └── AutomationHandler.ts
├── models/               # Model management
│   └── ModelManager.ts
├── benchmarks/            # Performance benchmarks
│   └── Benchmarks.ts
└── error/                 # Crash protection
    └── CrashProtection.ts
```

---

## SessionManager - Voice State Machine

### Purpose
Manages the complete lifecycle of a voice session, from activation to completion.

### Class Structure

```typescript
export class SessionManager {
  // State
  private state: VoiceSessionState = 'idle';
  private listeners: Set<StateChangeCallback> = new Set();
  private sessionId: string | null = null;
  private events: SessionEvent[] = [];
  private currentTranscript = '';
  private partialTranscript = '';
  private sessionStartTime?: number;
  private activationSource?: ActivationSource;
}
```

### State Flow

```
                    ┌─────────┐
                    │  idle   │
                    └────┬────┘
                         │ startSession()
                         ▼
                    ┌─────────┐
              ┌───▶ │ arming  │ ◀───┐
              │     └────┬────┘     │
              │          │          │
              │    300ms │          │ interrupt()
              │          ▼          │
              │     ┌──────────┐    │
              │     │listening │────┘
              │     └────┬────┘
              │          │ stopListening()
              │          ▼
              │     ┌────────────┐
              │     │transcribing│
              │     └─────┬──────┘
              │           │ setFinalTranscript()
              │           ▼
              │     ┌──────────┐
              │     │ thinking  │
              │     └────┬─────┘
              │           │ startSpeaking()
              │           ▼
              │     ┌──────────┐
              │     │ speaking │
              │     └────┬─────┘
              │           │
              │           │ requestConfirmation()
              │           ▼
              │     ┌────────────┐
              │     │ confirming │
              │     └──────┬─────┘
              │            │ approve()
              │            ▼
              │     ┌───────────┐
              │     │ executing │
              │     └─────┬─────┘
              │           │ complete
              │           ▼
              │     ┌──────┐
              └─────│ idle │
                    └──────┘

Failed paths:
- interrupt() → interrupted → idle
- fail() → failed → idle
```

### Key Methods

#### `startSession(source: ActivationSource): Promise<void>`
Initializes a new voice session.

```typescript
async startSession(source: ActivationSource): Promise<void> {
  // 1. Generate unique session ID
  this.sessionId = `session_${Date.now()}`;
  
  // 2. Clear previous session data
  this.events = [];
  this.currentTranscript = '';
  this.partialTranscript = '';
  
  // 3. Record activation source
  this.activationSource = source;
  this.sessionStartTime = Date.now();
  
  // 4. Transition to arming state
  this.transition('arming', { type: 'session_start', data: { source } });
  
  // 5. Wait 300ms for mic to be ready
  await new Promise(r => setTimeout(r, 300));
  
  // 6. Transition to listening
  this.transition('listening', { type: 'listening_start' });
}
```

#### `transition(newState: VoiceSessionState, event?: SessionEventInput): void`
Internal method that actually changes state.

```typescript
private transition(newState: VoiceSessionState, event?: SessionEventInput): void {
  // 1. Capture old state for logging
  const oldState = this.state;
  
  // 2. Update state
  this.state = newState;
  
  // 3. Record event with timestamp
  if (event) {
    this.events.push({ ...event, timestamp: Date.now() });
  }
  
  // 4. Log transition
  console.log(`[SessionManager] ${oldState} → ${newState}`);
  
  // 5. Notify all listeners
  this.listeners.forEach(cb => cb(newState, event));
}
```

#### `onStateChange(callback): () => void`
Subscribe to state changes.

```typescript
// Returns unsubscribe function
const unsubscribe = manager.onStateChange((state, event) => {
  console.log('State changed to:', state);
});

// Later, unsubscribe
unsubscribe();
```

#### `setPartialTranscript(text: string): void`
Updates the live transcript during listening.

```typescript
setPartialTranscript(text: string): void {
  // Store partial transcript
  this.partialTranscript = text;
  
  // Notify listeners (triggers UI update)
  this.listeners.forEach(cb => cb(this.state));
}
```

#### `setFinalTranscript(text: string): void`
Called when speech recognition completes.

```typescript
setFinalTranscript(text: string): void {
  // Move partial to final
  this.currentTranscript = text;
  this.partialTranscript = '';
  
  // Transition to transcribing state
  this.transition('transcribing', { type: 'transcript_final', data: { text } });
}
```

#### `interrupt(): Promise<void>`
Interrupts the current session (user pressed cancel).

```typescript
async interrupt(): Promise<void> {
  this.transition('interrupted', { type: 'interrupted' });
}
```

#### `fail(error: string): Promise<void>`
Marks session as failed with error.

```typescript
async fail(error: string): Promise<void> {
  // Transition to failed
  this.transition('failed', { type: 'error', data: { error } });
  
  // Wait 1 second to show error state
  await new Promise(r => setTimeout(r, 1000));
  
  // End session
  await this.endSession();
}
```

#### `canInterrupt(): boolean`
Determines if current state allows interruption.

```typescript
canInterrupt(): boolean {
  return ['listening', 'transcribing', 'thinking', 'speaking'].includes(this.state);
}
```

---

## ToolRegistry - Tool Execution System

### Purpose
Manages tool registration and execution with risk-based confirmation.

### Class Structure

```typescript
export class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();
  private executors: Map<string, ToolExecutor> = new Map();
}
```

### ToolExecutor Interface

```typescript
export interface ToolExecutor {
  execute(args: Record<string, any>): Promise<any>;
}
```

### Key Methods

#### `register(definition: ToolDefinition, executor: ToolExecutor): void`
Registers a tool with its executor.

```typescript
register(definition: ToolDefinition, executor: ToolExecutor): void {
  // Store definition
  this.tools.set(definition.id, definition);
  
  // Store executor
  this.executors.set(definition.id, executor);
}
```

#### `execute(toolId: string, args: Record<string, any>): Promise<ExecutionReceipt>`
Executes a tool and returns a receipt.

```typescript
async execute(
  toolId: string,
  args: Record<string, any>
): Promise<ExecutionReceipt> {
  // 1. Look up tool and executor
  const tool = this.tools.get(toolId);
  const executor = this.executors.get(toolId);
  
  // 2. Throw if not found
  if (!tool || !executor) {
    throw new Error(`Tool ${toolId} not found`);
  }
  
  // 3. Record start time for duration tracking
  const startTime = Date.now();
  
  // 4. Create tool call record
  const toolCall: ToolCall = {
    id: `call_${Date.now()}`,
    toolId,
    arguments: args,
    status: 'executing',
  };
  
  try {
    // 5. Execute the tool
    const result = await executor.execute(args);
    
    // 6. Return success receipt
    return {
      id: toolCall.id,
      toolId,
      status: 'success',
      input: args,
      output: result,
      timestamp: startTime,
      duration: Date.now() - startTime,
    };
  } catch (error: any) {
    // 7. Return failure receipt
    return {
      id: toolCall.id,
      toolId,
      status: 'failure',
      input: args,
      error: error.message,
      timestamp: startTime,
      duration: Date.now() - startTime,
    };
  }
}
```

#### `validateArgs(toolId: string, args: Record<string, any>): boolean`
Validates that required arguments are present.

```typescript
validateArgs(toolId: string, args: Record<string, any>): boolean {
  // Get tool definition
  const tool = this.tools.get(toolId);
  if (!tool) return false;
  
  // Extract required fields from JSON schema
  const required = (tool.inputSchema as any).required || [];
  
  // Check all required fields are present
  return required.every((r: string) => args[r] !== undefined);
}
```

---

## Tool Definitions

### Available Tools

1. **get_time** - Get current time/date
   - Risk: low
   - Confirmation: no
   
2. **create_reminder** - Create a reminder
   - Risk: medium
   - Confirmation: yes

3. **search_notes** - Search notes
   - Risk: low
   - Confirmation: no

4. **create_note** - Create a note
   - Risk: low
   - Confirmation: no

5. **get_calendar_events** - Read calendar
   - Risk: low
   - Confirmation: no

6. **create_calendar_event** - Create calendar event
   - Risk: medium
   - Confirmation: yes

7. **search_contacts** - Search contacts
   - Risk: low
   - Confirmation: no

8. **get_contact_details** - Get contact info
   - Risk: low
   - Confirmation: no

9. **search_apps** - Search installed apps
   - Risk: low
   - Confirmation: no

10. **launch_app** - Launch an app
    - Risk: medium
    - Confirmation: yes

11. **clipboard_read** - Read clipboard
    - Risk: low
    - Confirmation: no

12. **clipboard_write** - Write clipboard
    - Risk: medium
    - Confirmation: yes

---

## SecureStorage - Encrypted Storage

### Purpose
Provides encrypted local storage using MMKV.

### Usage

```typescript
import { SecureStorage, STORAGE_KEYS } from '@private-jarvis/assistant-core';

// Store data
SecureStorage.set('user_name', 'John');

// Retrieve data
const name = SecureStorage.get('user_name', 'Default');

// Delete data
SecureStorage.delete('user_name');

// Clear all
SecureStorage.clear();

// Get all keys
const keys = SecureStorage.getAllKeys();
```

### Storage Keys
```typescript
STORAGE_KEYS = {
  CONVERSATIONS: 'conversations',
  MEMORIES: 'memories',
  PREFERENCES: 'preferences',
  TOOL_RECEIPTS: 'tool_receipts',
  SETTINGS: 'settings',
  PERMISSIONS: 'permissions',
}
```

---

## MemoryStore - Persistent Memory

### Purpose
Manages structured memory including facts, preferences, and relationships.

### Key Methods

```typescript
class MemoryStore {
  // Add a memory
  async add(memory: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryRecord>
  
  // Get memory by ID
  async get(id: string): Promise<MemoryRecord | undefined>
  
  // Get memories by type
  async getByType(type: MemoryRecordType): Promise<MemoryRecord[]>
  
  // Search memories
  async search(query: string): Promise<MemoryRecord[]>
  
  // Update memory
  async update(id: string, updates: Partial<MemoryRecord>): Promise<MemoryRecord | undefined>
  
  // Delete memory
  async delete(id: string): Promise<boolean>
  
  // Get structured memory summary
  async getStructuredMemory(): Promise<StructuredMemory>
  
  // Helper methods
  async rememberFact(key: string, value: string): Promise<void>
  async rememberPreference(key: string, value: string): Promise<void>
}
```

---

## PrivacyManager - Privacy Controls

### Purpose
Manages privacy settings and data control.

### Key Methods

```typescript
class PrivacyManager {
  // Get current privacy settings
  getSettings(): PrivacySettings
  
  // Update settings
  async updateSettings(updates: Partial<PrivacySettings>): Promise<void>
  
  // Enable privacy mode (disables cloud)
  async enablePrivacyMode(): Promise<void>
  
  // Disable privacy mode
  async disablePrivacyMode(): Promise<void>
  
  // Check if privacy mode is on
  isPrivacyModeEnabled(): boolean
  
  // Get data summary
  async getDataSummary(): Promise<DataSummary>
  
  // Export all data as JSON
  async exportAllData(): Promise<string>
  
  // Delete all data
  async deleteAllData(): Promise<void>
  
  // Delete specific conversation
  async deleteConversation(id: string): Promise<void>
}
```

---

## Benchmarks - Performance Measurement

### Purpose
Tracks performance metrics for key operations.

### Benchmark Gates

```typescript
const BENCHMARK_GATES = {
  coldStartMs: 3000,           // App launch to interactive
  micToTranscriptMs: 1500,    // Press mic to text appear
  firstTokenMs: 1000,          // Send request to first token
  ttsStartMs: 500,             // Text to speech start
  localModelWarmupMs: 5000,    // Load local model
  toolCompletionMs: 2000,      // Tool execution time
};
```

### Usage

```typescript
import { benchmark, checkBenchmarkGate } from '@private-jarvis/assistant-core';

// Run a benchmark
const result = await benchmark.run(
  'micToTranscript',
  () => testMicToTranscript(),
  10
);

console.log(result.average); // Average time in ms

// Check against gate
checkBenchmarkGate('micToTranscriptMs', actualMs);
```

---

## CrashProtection - Error Handling

### Purpose
Catches unhandled errors and provides replayable logs.

### Features

- Global error handler for uncaught exceptions
- Promise rejection handler
- Error log storage (max 100)
- Native error reporting
- Session-based log retrieval

### Usage

```typescript
import { crashProtection } from '@private-jarvis/assistant-core';

// Get recent errors
const logs = crashProtection.getErrorLogs();

// Get logs for specific session
const sessionLogs = await crashProtection.getReplayableLogs('session_123');

// Clear logs
crashProtection.clearLogs();
```

---

## Integration Example

### Complete Voice Session Flow

```typescript
import { SessionManager } from '@private-jarvis/assistant-core';
import { createToolRegistry } from './tools';

const sessionManager = new SessionManager();
const toolRegistry = createToolRegistry();

// Subscribe to state changes
sessionManager.onStateChange((state, event) => {
  console.log('State:', state);
  
  switch (state) {
    case 'listening':
      startSpeechRecognition();
      break;
    case 'thinking':
      processWithAI();
      break;
    case 'confirming':
      showConfirmationUI();
      break;
  }
});

// Start session
await sessionManager.startSession('push-to-talk');

// User speaks, set transcript
sessionManager.setFinalTranscript("Create a reminder for tomorrow");

// Process with AI
await sessionManager.startThinking();
const response = await ai.chat([{ role: 'user', content: "Create a reminder" }]);

// AI wants to call a tool
await sessionManager.requestConfirmation(actionPlan);

// User confirms
const receipt = await toolRegistry.execute('create_reminder', { title: 'Test', time: '...' });

// Session complete
await sessionManager.endSession();
```
