# Contracts Package - Detailed Documentation

## Overview

The `@private-jarvis/contracts` package is the foundation of type safety in Private Jarvis. It defines all shared TypeScript interfaces that are used across the monorepo - between the mobile app, packages, and services.

## Location
```
packages/contracts/src/index.ts
```

## Interfaces Explained

### CapabilityMatrix

```typescript
export interface CapabilityMatrix {
  remoteLLM: boolean;
  localLLM: boolean;
  assistantRole: boolean;
  screenContext: boolean;
  accessibilityRead: boolean;
  accessibilityExec: boolean;
  wakeWord: boolean;
  iosShortcuts: boolean;
}
```

**Purpose**: Feature flag matrix that determines which capabilities are available on the current platform.

**Fields**:
- `remoteLLM`: Whether remote LLM (Ollama/cloud) is available
- `localLLM`: Whether local on-device inference is available
- `assistantRole`: Whether Android assistant role can be requested
- `screenContext`: Whether screen context can be read
- `accessibilityRead`: Whether accessibility service can read UI
- `accessibilityExec`: Whether accessibility can perform actions
- `wakeWord`: Whether always-listening wake word is enabled
- `iosShortcuts`: Whether iOS App Shortcuts are available

---

### AssistantRuntimeConfig

```typescript
export interface AssistantRuntimeConfig {
  mode: 'remote-preferred' | 'hybrid' | 'local-only';
  serverUrl: string;
  apiKey: string;
  preferredModel: string;
  timeout: number;
  capabilities: CapabilityMatrix;
}
```

**Purpose**: Runtime configuration for the assistant behavior.

**Fields**:
- `mode`: AI routing mode
  - `remote-preferred`: Use cloud AI, fall back to local
  - `hybrid`: Use both, route intelligently
  - `local-only`: Disable all cloud features (privacy mode)
- `serverUrl`: URL of the LLM gateway service
- `apiKey`: API key for authentication
- `preferredModel`: Model ID to use by default
- `timeout`: Request timeout in milliseconds
- `capabilities`: Feature availability matrix

---

### VoiceSessionState

```typescript
export type VoiceSessionState =
  | 'idle'
  | 'arming'
  | 'listening'
  | 'transcribing'
  | 'thinking'
  | 'speaking'
  | 'confirming'
  | 'executing'
  | 'interrupted'
  | 'failed';
```

**Purpose**: State machine states for the voice session.

**States**:
1. **idle** - No active session, waiting for user to activate
2. **arming** - Microphone is being prepared (takes ~300ms)
3. **listening** - Actively capturing audio input
4. **transcribing** - Converting audio to text
5. **thinking** - AI is processing the request
6. **speaking** - TTS is outputting response
7. **confirming** - Waiting for user to approve action
8. **executing** - Running tool/actions
9. **interrupted** - User cancelled mid-session
10. **failed** - Error occurred

---

### ActivationSource

```typescript
export type ActivationSource =
  | 'push-to-talk'
  | 'wake-word'
  | 'assistant-role'
  | 'notification-action'
  | 'quick-settings'
  | 'ios-shortcut'
  | 'siri'
  | 'app-intent';
```

**Purpose**: How the assistant was triggered.

**Sources**:
- `push-to-talk` - User pressed mic button (primary for Phase 1-2)
- `wake-word` - "Hey Jarvis" detected (Phase 8)
- `assistant-role` - Android assistant invocation (Phase 7)
- `notification-action` - User tapped notification (Phase 8)
- `quick-settings` - Quick Settings tile tap (Phase 8)
- `ios-shortcut` - iOS Shortcuts app (Phase 9)
- `siri` - Siri invocation (Phase 9)
- `app-intent` - App Intent triggered (Phase 9)

---

### AssistantSessionState

```typescript
export interface AssistantSessionState {
  status: VoiceSessionState;
  activationSource: ActivationSource;
  transcript: string;
  partialTranscript: string;
  conversationHistory: ConversationTurn[];
  pendingActions: ActionPlan[];
  currentToolCall?: ToolCall;
}
```

**Purpose**: Complete snapshot of a voice session.

**Fields**:
- `status`: Current state from VoiceSessionState
- `activationSource`: How session was started
- `transcript`: Final confirmed transcript
- `partialTranscript`: Live streaming transcript
- `conversationHistory`: All messages in this session
- `pendingActions`: Actions waiting for confirmation
- `currentToolCall`: Tool currently being executed

---

### ToolDefinition

```typescript
export interface ToolDefinition {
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

**Purpose**: Contract for a tool that the assistant can call.

**Fields**:
- `id`: Unique identifier (e.g., "get_time", "create_reminder")
- `name`: Display name
- `description`: What the tool does (used by AI)
- `inputSchema`: JSON Schema for input validation
- `outputSchema`: JSON Schema for output validation
- `riskLevel`: Security risk assessment
- `requiresConfirmation`: Whether user must approve
- `category`: Grouping (productivity, automation, etc.)

---

### ToolCall

```typescript
export interface ToolCall {
  id: string;
  toolId: string;
  arguments: object;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: unknown;
  error?: string;
}
```

**Purpose**: Instance of a tool being executed.

**Fields**:
- `id`: Unique call ID
- `toolId`: Which tool from ToolDefinition
- `arguments`: Input arguments
- `status`: Current execution state
- `result`: Output from successful execution
- `error`: Error message if failed

---

### RiskAssessment

```typescript
export interface RiskAssessment {
  overall: 'low' | 'medium' | 'high' | 'critical';
  factors: string[];
  requiresBiometric: boolean;
}
```

**Purpose**: Security evaluation of an action plan.

**Fields**:
- `overall`: Aggregated risk level
- `factors`: List of risk considerations
- `requiresBiometric`: Whether fingerprint/face auth required

---

### ActionPlan

```typescript
export interface ActionPlan {
  id: string;
  steps: ToolCall[];
  status: 'pending' | 'approved' | 'rejected' | 'executing' | 'completed' | 'failed';
  riskAssessment: RiskAssessment;
}
```

**Purpose**: A planned sequence of tool calls.

**Fields**:
- `id`: Unique plan ID
- `steps`: Ordered list of ToolCalls
- `status`: Current state of the plan
- `riskAssessment`: Security evaluation

---

### ExecutionReceipt

```typescript
export interface ExecutionReceipt {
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

**Purpose**: Complete record of tool execution for auditing.

**Fields**:
- `id`: Unique receipt ID
- `toolId`: Which tool was called
- `status`: Final outcome
- `input`: What was passed to the tool
- `output`: What the tool returned
- `error`: Error message if failed
- `timestamp`: When execution started (Unix ms)
- `duration`: How long it took (ms)

---

### MemoryRecord

```typescript
export interface MemoryRecord {
  id: string;
  type: MemoryRecordType;
  content: string;
  embeddings?: number[];
  metadata: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}
```

**Purpose**: An entry in the assistant's memory.

**Fields**:
- `id`: Unique memory ID
- `type`: Category of memory
- `content`: The actual memory content
- `embeddings`: Vector for semantic search (optional)
- `metadata`: Additional structured data
- `createdAt`: When created (Unix ms)
- `updatedAt`: Last modified (Unix ms)

**Memory Types**:
- `fact`: Factual information (e.g., user's name)
- `preference`: User preference (e.g., language)
- `relationship`: Relationship info (e.g., "John is my brother")
- `conversation`: Past conversation summary
- `session-summary`: Summary of current session

---

### ConversationTurn

```typescript
export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
}
```

**Purpose**: A single message in the conversation.

**Fields**:
- `id`: Unique turn ID
- `role`: Who said it
- `content`: The message text
- `timestamp`: When (Unix ms)
- `toolCalls`: Tools called during this turn (optional)

---

### AIProvider Interface

```typescript
export interface AIProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  chat(messages: ConversationTurn[]): Promise<ChatResponse>;
  streamChat(messages: ConversationTurn[], onChunk: (chunk: string) => void): Promise<void>;
  embed(text: string): Promise<number[]>;
  getModels(): Promise<ModelDescriptor[]>;
}
```

**Purpose**: Interface for AI backends (Ollama, llama.cpp, etc.)

**Methods**:
- `name`: Provider identifier
- `isAvailable()`: Check if provider can be used
- `chat()`: Send messages, get full response
- `streamChat()`: Stream response tokens
- `embed()`: Get text embeddings
- `getModels()`: List available models

---

### SpeechProvider Interface

```typescript
export interface SpeechProvider {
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

**Purpose**: Interface for speech recognition and TTS

**Methods**:
- `name`: Provider identifier
- `isAvailable()`: Check if speech is available
- `startListening()`: Begin audio capture
- `stopListening()`: End capture, return transcript
- `onTranscript()`: Register callback for live transcripts
- `speak()`: Convert text to speech
- `stopSpeaking()`: Cancel current speech
- `isSpeaking()`: Check if TTS is active
- `supportsContinuousListening()`: Can keep mic open
- `supportsInterruption()`: Can stop mid-speech

---

## Usage Examples

### Checking Feature Availability
```typescript
import { CapabilityMatrix } from '@private-jarvis/contracts';

const caps: CapabilityMatrix = {
  remoteLLM: true,
  localLLM: true,
  assistantRole: true,
  screenContext: true,
  accessibilityRead: false,
  accessibilityExec: false,
  wakeWord: false,
  iosShortcuts: false,
};

if (caps.assistantRole) {
  // Request Android assistant role
}
```

### Creating a Tool Definition
```typescript
import { ToolDefinition } from '@private-jarvis/contracts';

const reminderTool: ToolDefinition = {
  id: 'create_reminder',
  name: 'Create Reminder',
  description: 'Create a reminder with a title and time',
  inputSchema: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      time: { type: 'string' }, // ISO datetime
    },
    required: ['title', 'time'],
  },
  outputSchema: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
    },
  },
  riskLevel: 'medium',
  requiresConfirmation: true,
  category: 'productivity',
};
```

### Processing Session State
```typescript
import { VoiceSessionState } from '@private-jarvis/contracts';

function handleState(state: VoiceSessionState): void {
  switch (state) {
    case 'listening':
      showMicActiveUI();
      break;
    case 'thinking':
      showLoadingIndicator();
      break;
    case 'speaking':
      showResponse(state);
      break;
    case 'confirming':
      showConfirmationCard();
      break;
  }
}
```

## Notes

- All interfaces use Unix timestamps (milliseconds since epoch)
- The contracts package has no runtime dependencies - only TypeScript
- Interfaces are shared between React Native app and Node.js services
- JSON Schema is used for tool input/output validation
