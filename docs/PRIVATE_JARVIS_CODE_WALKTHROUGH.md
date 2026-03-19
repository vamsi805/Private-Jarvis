# Private Jarvis Code Walkthrough

This document provides a comprehensive walkthrough of the Private Jarvis React Native application, explaining how each part works and how they connect together to form a complete voice AI assistant system.

## Table of Contents

1. [Architecture Overview](#1-private-jarvis-architecture-overview)
2. [Entry Point: App.tsx](#2-apptsx-root-component)
3. [SessionManager: The Voice State Machine](#3-sessionmanager---the-voice-state-machine)
4. [Voice State Flow Diagram](#4-voice-state-flow-diagram)
5. [useVoiceSession Hook: Connecting State to UI](#4-usevoicesession-hook---connecting-state-to-ui)
6. [UI Components and State Connection](#6-ui-components-and-state-connection)
7. [Native Module: LlamaBridge (Android)](#7-native-module-llamabridge-android)
8. [JavaScript Calling Native Modules](#8-javascript-calling-native-modules)
9. [Tool Execution Flow](#9-tool-execution-flow)
10. [Provider System: AI and Speech](#10-provider-system-ai-and-speech)
11. [Memory and Storage](#11-memory-and-storage)
12. [Orchestrator: Bringing It All Together](#12-orchestrator-bringing-it-all-together)
13. [Privacy and Security](#13-privacy-and-security)
14. [Configuration and Feature Flags](#14-configuration-and-feature-flags)
15. [Complete User Interaction Flow](#15-complete-user-interaction-flow)

---

## 1. Private Jarvis Architecture Overview

Private Jarvis is a voice-first AI assistant built with React Native. The application follows a layered architecture that separates concerns across JavaScript/TypeScript code and native platform code.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              YOUR CODE (JavaScript/TypeScript)                   │
│                                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────────┐  │
│  │  Screens (apps/mobile/src/screens/):                                        │  │
│  │  - AssistantHomeScreen.tsx      Main voice assistant interface              │  │
│  │  - OnboardingScreen.tsx         First-time user setup                      │  │
│  │  - SettingsScreen.tsx           App configuration and preferences            │  │
│  │  - ConversationScreen.tsx       Chat history view                         │  │
│  │  - ModelManagerScreen.tsx       Local LLM model management                  │  │
│  │  - PrivacyDashboardScreen.tsx   Data and privacy controls                  │  │
│  │  - PermissionsScreen.tsx         Permission management                      │  │
│  │  - ExecutionHistoryScreen.tsx   Tool execution history                     │  │
│  └────────────────────────────────────────────────────────────────────────────┘  │
│                                       │                                           │
│                                       ▼                                           │
│  ┌────────────────────────────────────────────────────────────────────────────┐  │
│  │  UI Components (packages/ui/src/components/):                              │  │
│  │  - AssistantSheet.tsx           Bottom sheet container                     │  │
│  │  - MicButton.tsx                Push-to-talk microphone button             │  │
│  │  - TranscriptView.tsx           Speech transcript display                 │  │
│  │  - VoiceStateIndicator.tsx      Current state indicator dot + label       │  │
│  │  - ConfirmationCard.tsx          Action confirmation dialog                │  │
│  │  - ModelBadge.tsx               Current AI model display                 │  │
│  │  - CapabilityWarning.tsx        Feature availability warnings             │  │
│  └────────────────────────────────────────────────────────────────────────────┘  │
│                                       │                                           │
│                                       ▼                                           │
│  ┌────────────────────────────────────────────────────────────────────────────┐  │
│  │  UI Hooks (packages/ui/src/hooks/):                                         │  │
│  │  - useVoiceSession.ts           Main hook connecting UI to SessionManager   │  │
│  └────────────────────────────────────────────────────────────────────────────┘  │
│                                       │                                           │
│                                       ▼                                           │
│  ┌────────────────────────────────────────────────────────────────────────────┐  │
│  │  Assistant Core (packages/assistant-core/src/):                             │  │
│  │  - session/SessionManager.ts      Voice session state machine             │  │
│  │  - tools/ToolRegistry.ts          Tool registration and execution         │  │
│  │  - tools/ToolExecutor.ts          Tool execution with timeout/retry       │  │
│  │  - tools/definitions.ts           Tool schemas and metadata                │  │
│  │  - orchestration/                  │                                       │  │
│  │    AssistantOrchestrator.ts        │                                       │  │
│  │  - memory/MemoryStore.ts          Persistent memory storage               │  │
│  │  - memory/ConversationStore.ts    Conversation history                    │  │
│  │  - privacy/PrivacyManager.ts      Privacy settings and data management    │  │
│  │  - models/ModelManager.ts         Local LLM model management               │  │
│  │  - providers/                      │                                       │  │
│  │    - MockAIProvider.ts            Mock AI for testing                      │  │
│  │    - MockSpeechProvider.ts        Mock speech for testing                 │  │
│  │    - AndroidLlamaProvider.ts      Android native LLM integration          │  │
│  │  - storage/SecureStorage.ts       Encrypted MMKV storage                  │  │
│  │  - error/CrashProtection.ts       Error handling and logging              │  │
│  └────────────────────────────────────────────────────────────────────────────┘  │
│                                       │                                           │
│                                       ▼                                           │
│  ┌────────────────────────────────────────────────────────────────────────────┐  │
│  │  Contracts & Config:                                                         │  │
│  │  - packages/contracts/src/index.ts    All TypeScript interfaces             │  │
│  │  - packages/config/src/config.ts      Runtime configuration               │  │
│  │  - packages/config/src/featureFlags.ts Feature flags per platform           │  │
│  │  - packages/config/src/capabilities.ts Platform capability matrix           │  │
│  └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              NATIVE LAYER (Kotlin/Swift)                        │
│                                                                                  │
│  Android:                              iOS:                                      │
│  ┌────────────────────────────────┐   ┌────────────────────────────────────────┐ │
│  │ VoiceInteractionService         │   │ JarvisSpeech                           │ │
│  │ - System assistant integration  │   │ - Speech recognition                  │ │
│  │ - Voice intent handling          │   │ - Text-to-speech                      │ │
│  ├────────────────────────────────┤   ├────────────────────────────────────────┤ │
│  │ LlamaBridge                      │   │ JarvisKeychain                         │ │
│  │ - Local GGUF model loading       │   │ - Secure credential storage           │ │
│  │ - Streaming inference            │   ├────────────────────────────────────────┤ │
│  ├────────────────────────────────┤   │ App Intents                            │ │
│  │ JarvisTileService               │   │ - Siri integration                    │ │
│  │ - Quick settings tile           │   │ - Shortcuts app support               │ │
│  ├────────────────────────────────┤   └────────────────────────────────────────┘ │
│  │ SpeechRecognitionService        │                                             │
│  │ - Real-time speech recognition  │                                             │
│  └────────────────────────────────┘                                             │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Project Structure Summary

The codebase is organized as a monorepo using pnpm workspaces:

```
/apps/mobile/           - React Native mobile application
/packages/
  /assistant-core/      - Core voice assistant logic
  /ui/                  - Reusable UI components
  /config/              - Configuration and feature flags
  /contracts/           - TypeScript interfaces and types
/services/
  /llm-gateway/         - Remote LLM proxy service
```

---

## 2. App.tsx Root Component

The root component of the React Native application is located at `apps/mobile/App.tsx`. This is where the app journey begins when React Native finishes loading the JavaScript bundle.

```tsx
// apps/mobile/App.tsx

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

function App() {
  // useColorScheme returns 'dark' or 'light' based on system settings
  const isDarkMode = useColorScheme() === 'dark';

  return (
    // SafeAreaProvider handles safe area insets for notched devices
    <SafeAreaProvider>
      {/* StatusBar controls the appearance of the top status bar */}
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {/* Main content wrapped in safe area */}
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  // useSafeAreaInsets returns the safe area boundaries
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* NewAppScreen is a template screen - in production, this would be */}
      {/* replaced with your actual main screen */}
      <NewAppScreen
        templateFileName="App.tsx"
        safeAreaInsets={safeAreaInsets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
```

### Key Components Explained

**SafeAreaProvider**: React Native's safe area handling ensures content isn't obscured by device notches, camera cutouts, or home indicators. The `useSafeAreaInsets()` hook returns values like `{ top: 44, bottom: 34 }` on iPhone X and above.

**StatusBar**: Controls the translucency and color of the system status bar. `barStyle="light-content"` makes the status bar icons white (for dark backgrounds), while `barStyle="dark-content"` makes them black (for light backgrounds).

**View**: The fundamental React Native container for laying out child elements using Flexbox.

### How the App Component Fits Into the Architecture

The `App` component is the root of React's component tree. When it renders:

1. **React Native creates the component tree** starting from `App`
2. **SafeAreaProvider** makes safe area context available to all descendants
3. **AppContent** renders as the main content area
4. **Child components** would be rendered within `AppContent` (navigation containers, main screens, etc.)

In a production implementation, `AppContent` would typically contain:
- A navigation container (React Navigation)
- Screen components based on navigation state
- The voice assistant overlay/sheet

---

## 3. SessionManager - The Voice State Machine

The `SessionManager` is the heart of Private Jarvis's voice interaction system. Located at `packages/assistant-core/src/session/SessionManager.ts`, it implements a state machine that tracks the progress of a voice session from idle through listening, thinking, speaking, and back to idle.

### Understanding the State Machine

A state machine is a programming pattern where a system can be in one of several discrete states, and transitions between those states are explicitly defined and controlled. For a voice assistant, this is crucial because:

1. **User interactions are sequential** - You can't skip from "idle" to "speaking" without going through "listening" first
2. **UI must reflect reality** - The microphone button should look different when recording vs. when thinking
3. **Business logic depends on state** - We shouldn't try to interrupt if nothing is happening

### The VoiceSessionState Type

The complete set of states the session can be in:

```typescript
// packages/contracts/src/index.ts
export type VoiceSessionState =
  | 'idle'           // No active session, waiting for user
  | 'arming'         // Preparing microphone (300ms warm-up)
  | 'listening'       // Actively capturing speech
  | 'transcribing'    // Converting speech to text
  | 'thinking'        // AI is processing the request
  | 'speaking'        // AI is responding via TTS
  | 'confirming'      // Waiting for user to confirm an action
  | 'executing'       // Executing a tool/action
  | 'interrupted'     // Session was cancelled mid-flow
  | 'failed';         // Something went wrong
```

### SessionManager Implementation

```typescript
// packages/assistant-core/src/session/SessionManager.ts

import type { VoiceSessionState, ActivationSource, ActionPlan } from '@private-jarvis/contracts';

export interface SessionEvent {
  type: string;
  timestamp: number;
  data?: any;
}

type SessionEventInput = Omit<SessionEvent, 'timestamp'>;

// SessionManager is a class that manages the voice session state machine
export class SessionManager {
  // Internal state - this tracks WHERE we are in the voice flow
  private state: VoiceSessionState = 'idle';
  
  // Listeners are callbacks that get notified when state changes
  // Using a Set ensures no duplicate listeners
  private listeners: Set<(state: VoiceSessionState, event?: SessionEvent) => void> = new Set();
  
  // Session metadata
  private sessionId: string | null = null;
  private events: SessionEvent[] = [];
  private currentTranscript = '';
  private partialTranscript = '';
  private sessionStartTime?: number;
  private activationSource?: ActivationSource;

  // Getter for current state - components can poll this
  getState(): VoiceSessionState {
    return this.state;
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getTranscript(): string {
    return this.currentTranscript;
  }

  getPartialTranscript(): string {
    return this.partialTranscript;
  }

  getActivationSource(): ActivationSource | undefined {
    return this.activationSource;
  }

  getSessionDuration(): number {
    if (!this.sessionStartTime) return 0;
    return Date.now() - this.sessionStartTime;
  }

  // The state transition method - this is where state changes happen
  private transition(newState: VoiceSessionState, event?: SessionEventInput): void {
    const oldState = this.state;
    this.state = newState;

    // Store the event for session history
    if (event) {
      this.events.push({ ...event, timestamp: Date.now() });
    }

    // Log for debugging
    console.log(`[SessionManager] ${oldState} → ${newState}`);
    
    // Notify all listeners (UI components subscribe to these)
    this.listeners.forEach(cb => cb(newState, event ? { ...event, timestamp: Date.now() } : undefined));
  }

  // Subscribe to state changes - returns unsubscribe function
  onStateChange(callback: (state: VoiceSessionState, event?: SessionEvent) => void): () => void {
    this.listeners.add(callback);
    // Return cleanup function
    return () => this.listeners.delete(callback);
  }

  // Start a new voice session
  async startSession(source: ActivationSource): Promise<void> {
    // Generate unique ID for this session
    this.sessionId = `session_${Date.now()}`;
    
    // Clear previous session data
    this.events = [];
    this.currentTranscript = '';
    this.partialTranscript = '';
    this.activationSource = source;
    this.sessionStartTime = Date.now();

    // Transition to "arming" state
    // This triggers UI to show "Preparing mic..." or similar
    this.transition('arming', { type: 'session_start', data: { source } });

    // Wait 300ms for microphone to be ready (hardware warm-up)
    await new Promise(r => setTimeout(r, 300));
    
    // Transition to "listening" state
    // Now UI shows "Listening..." with red recording indicator
    this.transition('listening', { type: 'listening_start' });
  }

  // Update partial transcript (live, as user speaks)
  setPartialTranscript(text: string): void {
    this.partialTranscript = text;
    // Notify listeners but don't change state
    this.listeners.forEach(cb => cb(this.state));
  }

  // Final transcript received (user stopped speaking)
  setFinalTranscript(text: string): void {
    this.currentTranscript = text;
    this.partialTranscript = '';
    // Transition to "transcribing" state
    this.transition('transcribing', { type: 'transcript_final', data: { text } });
  }

  // AI has started thinking
  async startThinking(): Promise<void> {
    this.transition('thinking', { type: 'thinking_start' });
  }

  // AI has started speaking response
  async startSpeaking(): Promise<void> {
    this.transition('speaking', { type: 'speaking_start' });
  }

  // Request user confirmation for an action
  async requestConfirmation(action: ActionPlan): Promise<void> {
    this.transition('confirming', { type: 'confirmation_request', data: { action } });
  }

  // Start executing a tool
  async startExecuting(): Promise<void> {
    this.transition('executing', { type: 'execution_start' });
  }

  // User or system interrupted the session
  async interrupt(): Promise<void> {
    this.transition('interrupted', { type: 'interrupted' });
  }

  // Session failed with an error
  async fail(error: string): Promise<void> {
    this.transition('failed', { type: 'error', data: { error } });
    // Wait 1 second before ending so user can see the error
    await new Promise(r => setTimeout(r, 1000));
    await this.endSession();
  }

  // End the session, return to idle
  async endSession(): Promise<void> {
    this.transition('idle', { type: 'session_end' });
    this.sessionId = null;
    this.sessionStartTime = undefined;
    this.activationSource = undefined;
  }

  // Retry after failure
  async retry(): Promise<void> {
    this.transition('listening', { type: 'retry' });
  }

  // Helper methods to check capabilities in current state
  canInterrupt(): boolean {
    return ['listening', 'transcribing', 'thinking', 'speaking'].includes(this.state);
  }

  canConfirm(): boolean {
    return this.state === 'confirming';
  }

  canRetry(): boolean {
    return this.state === 'failed' || this.state === 'interrupted';
  }

  // Direct setters for states (used by orchestrator)
  setTranscribing(): void {
    this.transition('transcribing');
  }

  setThinking(): void {
    this.transition('thinking');
  }

  setSpeaking(): void {
    this.transition('speaking');
  }

  setConfirming(): void {
    this.transition('confirming');
  }

  setExecuting(): void {
    this.transition('executing');
  }
}
```

### Key Design Patterns in SessionManager

**Observer Pattern**: The `onStateChange` method follows the observer pattern. Components subscribe to state changes, and the SessionManager notifies them when changes occur. This decouples the state machine from the UI.

**Promise-based State Transitions**: Methods like `startSession()`, `fail()`, and `endSession()` are async because they may involve delays (like the 300ms arming delay or the 1s error display).

**Event Sourcing Light**: The `events` array stores a history of what happened in the session, which can be useful for debugging and session replay.

---

## 4. Voice State Flow Diagram

The following diagram shows the complete lifecycle of a voice session:

```
                          ┌─────────────────────────────────────┐
                          │          USER OPENS APP              │
                          └─────────────────────────────────────┘
                                          │
                                          ▼
                               ┌─────────────────────┐
                               │     state = 'idle'   │
                               │  (Ready to interact) │
                               └─────────────────────┘
                                          │
                                          │
              ┌───────────────────────────┼───────────────────────────┐
              │                           │                           │
              ▼                           ▼                           ▼
    ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
    │  Push-to-Talk   │         │    Wake Word    │         │   Assistant     │
    │   (tap mic)     │         │  ("Hey Jarvis") │         │   Role (Android)│
    └─────────────────┘         └─────────────────┘         └─────────────────┘
              │                           │                           │
              └───────────────────────────┼───────────────────────────┘
                                          │
                                          ▼
                         ┌────────────────────────────────────┐
                         │     SessionManager.startSession()   │
                         └────────────────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │    state = 'arming'     │
                              │  (Preparing mic...)     │
                              │  Duration: 300ms       │
                              └────────────────────────┘
                                          │
                                          │ (after 300ms)
                                          ▼
                              ┌────────────────────────┐
                              │   state = 'listening'  │
                              │  🔴 Recording...       │
                              │  Capturing audio       │
                              └────────────────────────┘
                                          │
              ┌───────────────────────────┼───────────────────────────┐
              │                           │                           │
              ▼                           ▼                           ▼
    ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
    │ User stops      │         │ User taps       │         │ Voice activity │
    │ speaking        │         │ mic again       │         │ ends            │
    │ (silence        │         │ (cancel)        │         │ (if continuous) │
    │ detection)      │         └─────────────────┘         └─────────────────┘
    └─────────────────┘                   │                           │
              │                           ▼                           │
              │                 ┌─────────────────┐                     │
              │                 │ state =         │                     │
              │                 │ 'interrupted'  │                     │
              │                 └─────────────────┘                     │
              │                           │                           │
              └───────────────────────────┼───────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │  state = 'transcribing' │
                              │  (Processing speech)   │
                              └────────────────────────┘
                                          │
                                          │ (transcription complete)
                                          ▼
                              ┌────────────────────────┐
                              │   state = 'thinking'   │
                              │  "Thinking..."         │
                              │  AI processing request │
                              └────────────────────────┘
                                          │
              ┌───────────────────────────┼───────────────────────────┐
              │                           │                           │
              ▼                           ▼                           │
    ┌─────────────────┐         ┌─────────────────┐                   │
    │ Response ready, │         │ Tool call       │                   │
    │ no tools       │         │ detected        │                   │
    │ needed         │         └─────────────────┘                   │
    └─────────────────┘                   │                           │
              │                           ▼                           │
              │                 ┌─────────────────┐                   │
              │                 │   Tool requires │                   │
              │                 │   confirmation  │                   │
              │                 └─────────────────┘                   │
              │                           │                           │
              │                           ▼                           │
              │                 ┌─────────────────┐                   │
              │                 │ state =         │                   │
              │                 │ 'confirming'   │                   │
              │                 └─────────────────┘                   │
              │                           │                           │
              │         ┌─────────────────┴─────────────────┐        │
              │         │                                   │        │
              │         ▼                                   ▼        │
              │  ┌─────────────────┐              ┌─────────────────┐│
              │  │  User confirms  │              │  User cancels   ││
              │  └─────────────────┘              └─────────────────┘│
              │         │                                   │        │
              │         └─────────────────┬─────────────────┘        │
              │                           │                           │
              │                           ▼                           │
              │                 ┌─────────────────┐                   │
              │                 │  state =        │                   │
              │                 │ 'executing'   │                   │
              │                 └─────────────────┘                   │
              │                           │                           │
              └───────────────────────────┼───────────────────────────┘
                                          │
                                          │ (execution complete)
                                          ▼
                              ┌────────────────────────┐
                              │   state = 'speaking'   │
                              │  🔊 Speaking response  │
                              │  TTS playback         │
                              └────────────────────────┘
                                          │
                                          │ (speech complete)
                                          ▼
                              ┌────────────────────────┐
                              │   Session ends        │
                              │   startSpeaking()     │
                              │   called              │
                              └────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │     state = 'idle'     │
                              │  (Ready for next)     │
                              └────────────────────────┘
```

### Alternative Flow: Error Handling

```
                              ┌────────────────────────┐
                              │   state = 'thinking'   │
                              │  (AI processing)       │
                              └────────────────────────┘
                                          │
                                          │ (error occurs)
                                          ▼
                              ┌────────────────────────┐
                              │   state = 'failed'    │
                              │  Error displayed      │
                              │  Duration: 1s         │
                              └────────────────────────┘
                                          │
                                          │ (after 1s)
                                          ▼
                              ┌────────────────────────┐
                              │   state = 'idle'      │
                              │   OR                  │
                              │   state = 'listening' │ ← if retry()
                              └────────────────────────┘
```

---

## 4. useVoiceSession Hook - Connecting State to UI

The `useVoiceSession` hook in `packages/ui/src/hooks/useVoiceSession.ts` is the bridge between the JavaScript business logic (SessionManager) and React UI components. It encapsulates the SessionManager instance and exposes its functionality as React state and callbacks.

```typescript
// packages/ui/src/hooks/useVoiceSession.ts

import { useState, useEffect, useCallback, useRef } from 'react';
import { SessionManager, type SessionEvent } from '@private-jarvis/assistant-core';
import type { VoiceSessionState, ActivationSource, ActionPlan } from '@private-jarvis/contracts';

// Options for customizing hook behavior
interface UseVoiceSessionOptions {
  onTranscript?: (text: string) => void;           // Called on partial transcript
  onFinalTranscript?: (text: string) void;         // Called when speech recognition completes
  onStateChange?: (state: VoiceSessionState) => void; // Called when state changes
}

export const useVoiceSession = (options: UseVoiceSessionOptions = {}) => {
  // React state variables - when these change, the UI automatically re-renders
  const [state, setState] = useState<VoiceSessionState>('idle');
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  
  // useRef creates a reference that persists across re-renders
  // Unlike useState, changing this doesn't trigger a re-render
  // This is perfect for holding the SessionManager instance
  const sessionManagerRef = useRef(new SessionManager());

  // useEffect runs after the component renders
  // This is where we set up subscriptions to the SessionManager
  useEffect(() => {
    // Subscribe to state changes from SessionManager
    const unsub = sessionManagerRef.current.onStateChange((newState: VoiceSessionState, event?: SessionEvent) => {
      // Update React state - this triggers a re-render
      setState(newState);
      
      // Call the optional onStateChange callback
      options.onStateChange?.(newState);

      // Handle transcript events
      if (event?.type === 'transcript_final') {
        setTranscript(event.data.text);
        options.onFinalTranscript?.(event.data.text);
      }
      if (event?.type === 'transcript_partial') {
        setPartialTranscript(event.data.text);
        options.onTranscript?.(event.data.text);
      }
    });

    // Cleanup function - runs when component unmounts
    return unsub;
  }, []); // Empty dependency array = run once on mount

  // useCallback memoizes functions - they're only recreated if dependencies change
  // This prevents unnecessary re-renders of child components

  const startSession = useCallback(async (source: ActivationSource = 'push-to-talk') => {
    await sessionManagerRef.current.startSession(source);
  }, []);

  const endSession = useCallback(async () => {
    await sessionManagerRef.current.endSession();
    setTranscript('');
    setPartialTranscript('');
  }, []);

  const interrupt = useCallback(async () => {
    await sessionManagerRef.current.interrupt();
  }, []);

  const retry = useCallback(async () => {
    await sessionManagerRef.current.retry();
  }, []);

  const setPartialTranscriptText = useCallback((text: string) => {
    sessionManagerRef.current.setPartialTranscript(text);
    setPartialTranscript(text);
  }, []);

  const setFinalTranscriptText = useCallback((text: string) => {
    sessionManagerRef.current.setFinalTranscript(text);
    setTranscript(text);
    setPartialTranscript('');
  }, []);

  const startThinking = useCallback(async () => {
    await sessionManagerRef.current.startThinking();
  }, []);

  const startSpeaking = useCallback(async () => {
    await sessionManagerRef.current.startSpeaking();
  }, []);

  const requestConfirmation = useCallback(async (action: ActionPlan) => {
    await sessionManagerRef.current.requestConfirmation(action);
  }, []);

  const startExecuting = useCallback(async () => {
    await sessionManagerRef.current.startExecuting();
  }, []);

  const fail = useCallback(async (error: string) => {
    await sessionManagerRef.current.fail(error);
  }, []);

  // Return all the state and methods the UI component needs
  return {
    state,
    transcript,
    partialTranscript,
    startSession,
    endSession,
    interrupt,
    retry,
    setPartialTranscriptText,
    setFinalTranscriptText,
    startThinking,
    startSpeaking,
    requestConfirmation,
    startExecuting,
    fail,
    canInterrupt: sessionManagerRef.current.canInterrupt(),
    canRetry: sessionManagerRef.current.canRetry(),
  };
};
```

### How the Hook Works

**State Synchronization**: The hook maintains its own React state (`state`, `transcript`, `partialTranscript`) which is updated when the SessionManager emits events. This is necessary because React components can't directly observe changes in plain JavaScript objects.

**Event Flow**:
```
User taps mic
    ↓
Component calls startSession()
    ↓
SessionManager.startSession() runs
    ↓
SessionManager transitions to 'listening'
    ↓
SessionManager calls all registered callbacks
    ↓
useVoiceSession's callback runs
    ↓
setState('listening') is called
    ↓
React re-renders the component
    ↓
UI updates to show "listening" state
```

**Clean Subscriptions**: The `useEffect` returns a cleanup function that unsubscribes when the component unmounts. This prevents memory leaks and stale callbacks.

---

## 5. UI Components and State Connection

The UI components in `packages/ui/src/components/` are designed to be stateless and receive all their data via props. They connect to the voice session through the `useVoiceSession` hook.

### MicButton Component

The `MicButton` component displays different visual states based on the current voice session state.

```tsx
// packages/ui/src/components/MicButton.tsx

import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import type { VoiceSessionState } from '../types/voice';

interface MicButtonProps {
  state: VoiceSessionState;    // Current voice session state
  onPress: () => void;         // Called when button is tapped
  onCancel: () => void;        // Called when user wants to cancel
}

// Visual configuration for each state
const STATE_STYLES: Record<VoiceSessionState, { bg: string; icon: string }> = {
  idle:          { bg: '#1C1C1F', icon: '#FFFFFF' },  // Dark gray
  arming:        { bg: '#FFB800', icon: '#000000' },  // Yellow - preparing
  listening:     { bg: '#00FF88', icon: '#000000' },  // Green - active recording
  transcribing:  { bg: '#00FF88', icon: '#000000' },  // Green - processing
  thinking:      { bg: '#00D4FF', icon: '#000000' },  // Cyan - AI working
  speaking:      { bg: '#FF6B00', icon: '#FFFFFF' },  // Orange - output
  confirming:    { bg: '#FFB800', icon: '#000000' },  // Yellow - needs confirmation
  executing:     { bg: '#00D4FF', icon: '#000000' },  // Cyan - tool running
  interrupted:   { bg: '#FF2D55', icon: '#FFFFFF' },  // Red - cancelled
  failed:        { bg: '#FF2D55', icon: '#FFFFFF' },  // Red - error
};

export const MicButton: React.FC<MicButtonProps> = ({ state, onPress, onCancel }) => {
  const theme = useTheme();
  
  // Button is "active" when recording or transcribing
  // In active state, tapping cancels; otherwise tapping starts
  const isActive = state === 'listening' || state === 'transcribing';
  const style = STATE_STYLES[state];
  
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: style.bg }]}
      // If active, call onCancel; otherwise call onPress
      onPress={isActive ? onCancel : onPress}
      activeOpacity={0.8}  // Visual feedback on press
    >
      {/* The microphone icon (simplified as a circle) */}
      <View style={[styles.icon, { borderColor: style.icon }]} />
      
      {/* Pulse ring animation when recording */}
      {isActive && (
        <View style={styles.pulseRing} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 72,
    height: 72,
    borderRadius: 36,  // Makes it a perfect circle
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderRadius: 12,
  },
  pulseRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#00FF88',  // Matches listening state
  },
});
```

### VoiceStateIndicator Component

Shows a colored dot and text label indicating the current state.

```tsx
// packages/ui/src/components/VoiceStateIndicator.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import type { VoiceSessionState } from '../types/voice';

// Color mapping for each state
const STATE_COLORS: Record<VoiceSessionState, string> = {
  idle:          '#6B6B70',   // Gray
  arming:        '#FFB800',   // Yellow
  listening:     '#00FF88',   // Green
  transcribing:  '#00FF88',   // Green
  thinking:      '#00D4FF',   // Cyan
  speaking:      '#FF6B00',   // Orange
  confirming:    '#FFB800',   // Yellow
  executing:     '#00D4FF',   // Cyan
  interrupted:   '#FF2D55',   // Red
  failed:        '#FF2D55',   // Red
};

// Human-readable labels
const STATE_LABELS: Record<VoiceSessionState, string> = {
  idle:          'Ready',
  arming:        'Arming...',
  listening:     'Listening',
  transcribing:  'Transcribing...',
  thinking:      'Thinking...',
  speaking:      'Speaking',
  confirming:    'Confirm',
  executing:     'Executing',
  interrupted:   'Interrupted',
  failed:        'Failed',
};

interface VoiceStateIndicatorProps {
  state: VoiceSessionState;
}

export const VoiceStateIndicator: React.FC<VoiceStateIndicatorProps> = ({ state }) => {
  const theme = useTheme();
  const color = STATE_COLORS[state];
  const label = STATE_LABELS[state];
  
  return (
    <View style={styles.container}>
      {/* Colored dot indicating state */}
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,  // Makes it a circle
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,  // Spaced out for elegance
  },
});
```

### AssistantHomeScreen: Putting It All Together

The main screen that uses `useVoiceSession` to connect UI components to the session state:

```tsx
// apps/mobile/src/screens/AssistantHomeScreen.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme, AssistantSheet, VoiceStateIndicator, MicButton, ModelBadge } from '@private-jarvis/ui';
import { VoiceSessionState, ModelDescriptor } from '@private-jarvis/contracts';

// Props interface - all data comes from parent or hooks
interface AssistantHomeScreenProps {
  voiceState: VoiceSessionState;
  transcript: string;
  partialTranscript: string;
  currentModel: ModelDescriptor;
  onMicPress: () => void;
  onCancel: () => void;
  onOpenSettings: () => void;
}

export const AssistantHomeScreen: React.FC<AssistantHomeScreenProps> = ({
  voiceState,
  transcript,
  partialTranscript,
  currentModel,
  onMicPress,
  onCancel,
  onOpenSettings,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header with model badge and settings */}
      <View style={styles.header}>
        <ModelBadge 
          {...currentModel}  // Passes name, provider, isLocal
        />
        <TouchableOpacity onPress={onOpenSettings}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 24 }}>⚙️</Text>
        </TouchableOpacity>
      </View>
      
      {/* Main content area - transcript and state indicator */}
      <View style={styles.main}>
        <VoiceStateIndicator state={voiceState} />
        
        <View style={styles.transcriptContainer}>
          {/* Show final transcript if available */}
          {transcript ? (
            <Text style={[styles.transcript, { color: theme.colors.textPrimary }]}>
              {transcript}
            </Text>
          ) : partialTranscript ? (
            /* Show partial transcript as user speaks */
            <Text style={[styles.transcript, { color: theme.colors.textSecondary }]}>
              {partialTranscript}
            </Text>
          ) : (
            /* Show placeholder when idle */
            <Text style={[styles.placeholder, { color: theme.colors.textTertiary }]}>
              Tap the mic and speak
            </Text>
          )}
        </View>
      </View>
      
      {/* Bottom area - mic button */}
      <View style={styles.micContainer}>
        <MicButton
          state={voiceState}
          onPress={onMicPress}
          onCancel={onCancel}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16 
  },
  main: { 
    flex: 1, 
    padding: 24, 
    justifyContent: 'center' 
  },
  transcriptContainer: { marginTop: 24 },
  transcript: { 
    fontSize: 20, 
    lineHeight: 30, 
    fontFamily: 'Menlo'  // Monospace for code-like appearance
  },
  placeholder: { 
    fontSize: 18, 
    fontStyle: 'italic' 
  },
  micContainer: { 
    paddingBottom: 48, 
    alignItems: 'center' 
  },
});
```

### TranscriptView Component

Handles the display of both final and partial transcripts with cursor animation:

```tsx
// packages/ui/src/components/TranscriptView.tsx

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../theme';

interface TranscriptViewProps {
  transcript: string;         // Final transcript
  partialTranscript: string;   // Live transcript as user speaks
  isActive: boolean;           // Whether currently listening
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  transcript,
  partialTranscript,
  isActive,
}) => {
  const theme = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  
  // Auto-scroll when partial transcript updates
  useEffect(() => {
    if (partialTranscript) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [partialTranscript]);
  
  return (
    <ScrollView 
      ref={scrollRef}
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* Show final transcript */}
      {transcript ? (
        <Text style={[styles.transcript, { color: theme.colors.textPrimary }]}>
          {transcript}
        </Text>
      ) : null}
      
      {/* Show partial transcript with blinking cursor */}
      {partialTranscript ? (
        <Text style={[styles.partial, { color: theme.colors.textSecondary }]}>
          {partialTranscript}
          <Text style={styles.cursor}>|</Text>  {/* Blinking cursor */}
        </Text>
      ) : null}
      
      {/* Show placeholder when no transcript */}
      {!transcript && !partialTranscript && (
        <Text style={[styles.placeholder, { color: theme.colors.textTertiary }]}>
          {isActive ? 'Listening...' : 'Tap the mic to start'}
        </Text>
      )}
    </ScrollView>
  );
};
```

---

## 6. ConfirmationCard Component

When tools require user confirmation (medium or high risk actions), the `ConfirmationCard` displays the action details and risk level:

```tsx
// packages/ui/src/components/ConfirmationCard.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface ConfirmationCardProps {
  title: string;                              // Action title
  description: string;                        // What will happen
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  onConfirm: () => void;                       // User approves
  onCancel: () => void;                        // User rejects
}

// Color coding for risk levels
const RISK_COLORS = {
  low:      '#00FF88',  // Green
  medium:   '#FFB800',  // Yellow
  high:     '#FF6B00',  // Orange
  critical: '#FF2D55',  // Red
};

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  title,
  description,
  riskLevel,
  onConfirm,
  onCancel,
}) => {
  const theme = useTheme();
  const riskColor = RISK_COLORS[riskLevel];
  
  return (
    <View style={[
      styles.card, 
      { 
        backgroundColor: theme.colors.backgroundSurface, 
        borderColor: riskColor  // Border color indicates risk
      }
    ]}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
        {description}
      </Text>
      
      {/* Risk level badge */}
      <View style={styles.riskBadge}>
        <View style={[styles.riskDot, { backgroundColor: riskColor }]} />
        <Text style={[styles.riskLabel, { color: riskColor }]}>
          {riskLevel.toUpperCase()}
        </Text>
      </View>
      
      {/* Action buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity 
          style={[styles.button, styles.cancelBtn, { backgroundColor: theme.colors.background }]} 
          onPress={onCancel}
        >
          <Text style={{ color: theme.colors.textSecondary }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, styles.confirmBtn, { backgroundColor: riskColor }]} 
          onPress={onConfirm}
        >
          <Text style={{ color: '#000000', fontWeight: '600' }}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
```

---

## 7. Native Module: LlamaBridge (Android)

On Android, the `LlamaBridge` native module provides access to locally-running LLM models in GGUF format. This is implemented in Kotlin and communicates with the JavaScript layer via React Native's native module bridge.

### Kotlin Implementation Structure

```kotlin
// apps/mobile/android/.../LlamaBridge.kt

// LlamaBridge extends ReactContextBaseJavaModule, making it a React Native native module
class LlamaBridge(reactContext: ReactApplicationContext) 
    : ReactContextBaseJavaModule(reactContext) {
    
    // Override the name method to define how JavaScript refers to this module
    override fun getName(): String = "LlamaBridge"
    
    // This method is CALLED FROM JAVASCRIPT
    // @ReactMethod marks it as callable from JS
    // Promise is React Native's way of handling async results
    @ReactMethod
    fun loadModel(modelPath: String, promise: Promise) {
        // This runs on a Kotlin coroutine (background thread)
        scope.launch {
            try {
                // Call native C++ code to load the model
                val result = nativeLoadModel(modelPath)
                
                if (result == 0) {
                    // Resolve the promise - return to JavaScript
                    promise.resolve(true)
                } else {
                    // Reject the promise with an error
                    promise.reject("LOAD_ERROR", "Failed to load model at $modelPath")
                }
            } catch (e: Exception) {
                // Handle exceptions by rejecting the promise
                promise.reject("LOAD_ERROR", e.message)
            }
        }
    }
    
    // Streaming generation - sends tokens back to JavaScript as they're generated
    @ReactMethod
    fun generateStreaming(prompt: String, options: ReadableMap, eventName: String) {
        scope.launch {
            // Call native C++ streaming generation
            nativeGenerateStreaming(prompt) { token ->
                // This callback is called for EACH token generated
                // We send it back to JavaScript via events
                sendEvent(eventName, Arguments.createMap().apply {
                    putString("token", token)
                })
            }
        }
    }
    
    // Check if model is loaded
    @ReactMethod
    fun isModelLoaded(promise: Promise) {
        promise.resolve(isModelLoaded)
    }
    
    // Unload the model to free memory
    @ReactMethod
    fun unloadModel(promise: Promise) {
        scope.launch {
            val result = nativeUnloadModel()
            promise.resolve(result == 0)
        }
    }
    
    // Regular (non-streaming) generation
    @ReactMethod
    fun generate(prompt: String, options: ReadableMap, promise: Promise) {
        scope.launch {
            val result = nativeGenerate(prompt, options.getInt("maxTokens"))
            promise.resolve(result)
        }
    }
    
    // Helper method to send events to JavaScript
    private fun sendEvent(eventName: String, params: WritableMap) {
        // reactContext is available from ReactContextBaseJavaModule
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }
}
```

### Native Module Registration

For the native module to be available, it must be registered in a ReactPackage:

```kotlin
// apps/mobile/android/.../LlamaPackage.kt

class LlamaPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(LlamaBridge(reactContext))
    }
    
    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
```

And registered in `MainApplication.kt`:

```kotlin
// apps/mobile/android/.../MainApplication.kt

override fun getPackages(): List<ReactPackage> {
    return PackageList(this).packages.apply {
        // Add our custom package
        add(LlamaPackage())
    }
}
```

---

## 8. JavaScript Calling Native Modules

From the JavaScript side, native modules are accessed through `NativeModules`:

```typescript
// packages/assistant-core/src/providers/AndroidLlamaProvider.ts

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import type { AIProvider, ChatResponse, ModelDescriptor, ConversationTurn } from '@private-jarvis/contracts';

// Get reference to the native module
const { LlamaBridge } = NativeModules;

interface LlamaOptions {
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  repeatPenalty?: number;
}

export class AndroidLlamaProvider implements AIProvider {
  name = 'AndroidLlama';
  private isLoaded = false;
  private eventEmitter?: NativeEventEmitter;
  
  constructor() {
    // Only initialize on Android with LlamaBridge available
    if (Platform.OS === 'android' && LlamaBridge) {
      this.eventEmitter = new NativeEventEmitter(LlamaBridge);
    }
  }
  
  // Check if the native module and model are available
  async isAvailable(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    if (!LlamaBridge) return false;
    
    try {
      return await LlamaBridge.isModelLoaded();
    } catch {
      return false;
    }
  }
  
  // Load a GGUF model from the specified path
  async loadModel(modelPath: string): Promise<boolean> {
    if (!LlamaBridge) {
      throw new Error('LlamaBridge not available');
    }
    
    // Call the native method - returns a Promise
    const result = await LlamaBridge.loadModel(modelPath);
    this.isLoaded = result;
    return result;
  }
  
  // Non-streaming chat
  async chat(messages: ConversationTurn[]): Promise<ChatResponse> {
    if (!this.isLoaded) {
      throw new Error('No model loaded');
    }
    
    const prompt = this.buildPrompt(messages);
    
    // Call native generation method
    const result = await LlamaBridge.generate(prompt, {
      maxTokens: 512,
      temperature: 0.7,
    });
    
    return {
      content: result,
      finishReason: 'stop',
    };
  }
  
  // Streaming chat - uses event emitter to receive tokens
  async streamChat(
    messages: ConversationTurn[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    if (!this.isLoaded) {
      throw new Error('No model loaded');
    }
    
    const prompt = this.buildPrompt(messages);
    
    return new Promise((resolve, reject) => {
      if (!this.eventEmitter) {
        reject(new Error('Event emitter not available'));
        return;
      }
      
      // Subscribe to token events from native
      const subscription = this.eventEmitter.addListener(
        'onToken', 
        (event: { error?: string; token?: string }) => {
          if (event.error) {
            reject(new Error(event.error));
            subscription.remove();
            return;
          }
          
          if (event.token) {
            // Call the callback with each token
            onChunk(event.token);
          }
        }
      );
      
      // Start streaming - native will emit events
      LlamaBridge.generateStreaming(prompt, {
        maxTokens: 512,
        temperature: 0.7,
      }).then(() => {
        // Streaming complete
        subscription.remove();
        resolve();
      }).catch((err: Error) => {
        subscription.remove();
        reject(err);
      });
    });
  }
  
  async embed(text: string): Promise<number[]> {
    throw new Error('Embeddings not supported on local model');
  }
  
  async getModels(): Promise<ModelDescriptor[]> {
    // Return available local models
    return [
      {
        id: 'llama2-7b',
        name: 'Llama 2 7B',
        provider: 'ollama',
        contextLength: 4096,
        supportsStreaming: true,
        supportsTools: false,
        isLocal: true,
      },
      // ... other models
    ];
  }
  
  // Build prompt from conversation messages
  private buildPrompt(messages: ConversationTurn[]): string {
    const systemPrompt = 'You are Private Jarvis, a helpful AI assistant.';
    
    let prompt = `[INST] <<SYS>>\n${systemPrompt}\n<</SYS>>\n\n`;
    
    for (const msg of messages) {
      if (msg.role === 'user') {
        prompt += `${msg.content} [/INST] `;
      } else if (msg.role === 'assistant') {
        prompt += `${msg.content} </s><s>[INST] `;
      }
    }
    
    return prompt;
  }
}
```

### How Streaming Works

The streaming flow:

```
JavaScript                           Native (Kotlin)
    │                                      │
    │  LlamaBridge.generateStreaming()    │
    │─────────────────────────────────────▶│
    │                                      │
    │                                      │ Start generation
    │                                      │ ┌─────────────────┐
    │                                      │ │ Generate token  │
    │                                      │ │ with C++/ llama.cpp
    │                                      │ └─────────────────┘
    │                                      │         │
    │  'onToken' event { token: "Hello" } │         │
    │◀─────────────────────────────────────│         │
    │                                      │         │
    │                                      │ ┌─────────────────┐
    │                                      │ │ Generate token │
    │                                      │ └─────────────────┘
    │                                      │         │
    │  'onToken' event { token: " world" }│         │
    │◀─────────────────────────────────────│         │
    │                                      │         │
    │         ... more tokens ...          │         │
    │                                      │         │
    │                                      │ ┌─────────────────┐
    │                                      │ │ Generation done │
    │                                      │ └─────────────────┘
    │                                      │
    │  Promise resolves                    │
    │◀─────────────────────────────────────│
    │                                      │
```

---

## 9. Tool Execution Flow

Tools allow the AI to perform actions beyond just generating text. The tool system has several components working together.

### ToolDefinition Interface

Tools are defined with metadata that describes what they do:

```typescript
// packages/contracts/src/index.ts

export interface ToolDefinition {
  id: string;                    // Unique identifier, e.g., 'create_reminder'
  name: string;                  // Human-readable name
  description: string;           // What the tool does
  inputSchema: object;           // JSON Schema for input validation
  outputSchema: object;          // JSON Schema for output
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresConfirmation: boolean; // Does user need to approve?
  category: string;             // e.g., 'productivity', 'automation'
}

export interface ToolCall {
  id: string;                    // Unique call ID
  toolId: string;                // Reference to ToolDefinition
  arguments: object;             // Actual arguments passed
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: unknown;              // What the tool returned
  error?: string;                // Error message if failed
}

export interface ExecutionReceipt {
  id: string;
  toolId: string;
  status: 'success' | 'failure' | 'cancelled';
  input: object;
  output?: object;
  error?: string;
  timestamp: number;
  duration: number;              // How long execution took
}
```

### ToolRegistry

The registry maintains all available tools and their executors:

```typescript
// packages/assistant-core/src/tools/ToolRegistry.ts

import { ToolDefinition, ToolCall, ExecutionReceipt } from '@private-jarvis/contracts';

// Executor is a simple interface for running tools
export interface ToolExecutor {
  execute(args: Record<string, any>): Promise<any>;
}

export class ToolRegistry {
  // Maps tool ID to its definition
  private tools: Map<string, ToolDefinition> = new Map();
  
  // Maps tool ID to its executor
  private executors: Map<string, ToolExecutor> = new Map();
  
  // Register a tool with its executor
  register(definition: ToolDefinition, executor: ToolExecutor): void {
    this.tools.set(definition.id, definition);
    this.executors.set(definition.id, executor);
  }
  
  // Look up a tool by ID
  getTool(id: string): ToolDefinition | undefined {
    return this.tools.get(id);
  }
  
  // Get all registered tools
  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }
  
  // Get tools by category
  getToolsByCategory(category: string): ToolDefinition[] {
    return this.getAllTools().filter(t => t.category === category);
  }
  
  // Execute a tool call
  async execute(
    toolId: string,
    args: Record<string, any>
  ): Promise<ExecutionReceipt> {
    const tool = this.tools.get(toolId);
    const executor = this.executors.get(toolId);
    
    if (!tool || !executor) {
      throw new Error(`Tool ${toolId} not found`);
    }
    
    const startTime = Date.now();
    const toolCall: ToolCall = {
      id: `call_${Date.now()}`,
      toolId,
      arguments: args,
      status: 'executing',
    };
    
    try {
      // Execute the tool
      const result = await executor.execute(args);
      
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
  
  // Validate arguments against tool's input schema
  validateArgs(toolId: string, args: Record<string, any>): boolean {
    const tool = this.tools.get(toolId);
    if (!tool) return false;
    
    const required = (tool.inputSchema as any).required || [];
    return required.every((r: string) => args[r] !== undefined);
  }
}
```

### ToolExecutor

The ToolExecutor handles execution with timeout and retry logic:

```typescript
// packages/assistant-core/src/tools/ToolExecutor.ts

import type { ToolCall, ExecutionReceipt, ToolDefinition } from '@private-jarvis/contracts';

export interface ToolExecutorConfig {
  timeout: number;     // Max execution time in ms
  maxRetries: number;  // How many times to retry on failure
}

export class ToolExecutor {
  private registry: Map<string, ToolDefinition> = new Map();
  private config: ToolExecutorConfig;

  constructor(config: ToolExecutorConfig = { timeout: 30000, maxRetries: 3 }) {
    this.config = config;
  }

  registerTool(tool: ToolDefinition): void {
    this.registry.set(tool.id, tool);
  }

  getTool(id: string): ToolDefinition | undefined {
    return this.registry.get(id);
  }

  async execute(toolCall: ToolCall): Promise<ExecutionReceipt> {
    const startTime = Date.now();
    const tool = this.registry.get(toolCall.toolId);

    if (!tool) {
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'failure',
        input: toolCall.arguments,
        error: `Tool ${toolCall.toolId} not found`,
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    }

    try {
      // Execute with timeout
      const result = await this.executeWithTimeout(
        tool, 
        toolCall.arguments as Record<string, unknown>
      );
      
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'success',
        input: toolCall.arguments,
        output: result as object | undefined,
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'failure',
        input: toolCall.arguments,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    }
  }

  private async executeWithTimeout(
    tool: ToolDefinition, 
    args: Record<string, unknown>
  ): Promise<unknown> {
    return new Promise((resolve, reject) => {
      // Set timeout
      const timer = setTimeout(() => {
        reject(new Error(`Tool ${tool.id} timed out after ${this.config.timeout}ms`));
      }, this.config.timeout);

      // Execute the tool
      this.executeTool(tool, args)
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  // Dispatch to actual tool implementation
  private async executeTool(tool: ToolDefinition, args: Record<string, unknown>): Promise<unknown> {
    switch (tool.id) {
      case 'get_time':
        return this.getTime();
      case 'create_reminder':
        return this.createReminder(args);
      case 'search_notes':
        return this.searchNotes(args);
      default:
        return { success: true, message: 'Mock execution' };
    }
  }

  private getTime(): { time: string; timezone: string } {
    const now = new Date();
    return {
      time: now.toLocaleTimeString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  private createReminder(args: Record<string, unknown>): { id: string; success: boolean } {
    return {
      id: `reminder_${Date.now()}`,
      success: true
    };
  }

  private searchNotes(args: Record<string, unknown>): { results: string[] } {
    return {
      results: ['Sample note 1', 'Sample note 2']
    };
  }
}
```

### Tool Definitions

Pre-defined tools in the system:

```typescript
// packages/assistant-core/src/tools/definitions.ts

import { ToolDefinition } from '@private-jarvis/contracts';

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    id: 'get_time',
    name: 'Get Time',
    description: 'Get the current time and date',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        time: { type: 'string' },
        date: { type: 'string' },
        timezone: { type: 'string' },
      },
    },
    riskLevel: 'low',           // Safe - read-only
    requiresConfirmation: false,
    category: 'information',
  },
  {
    id: 'create_reminder',
    name: 'Create Reminder',
    description: 'Create a reminder with a title and time',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Title of the reminder' },
        time: { type: 'string', description: 'ISO datetime string' },
        notes: { type: 'string', description: 'Optional notes' },
      },
      required: ['title', 'time'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        time: { type: 'string' },
      },
    },
    riskLevel: 'medium',        // Modifies user data
    requiresConfirmation: true, // User should approve
    category: 'productivity',
  },
  {
    id: 'clipboard_read',
    name: 'Read Clipboard',
    description: 'Read the current clipboard content',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        content: { type: 'string' },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'utility',
  },
  {
    id: 'clipboard_write',
    name: 'Write Clipboard',
    description: 'Write text to clipboard',
    inputSchema: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'Text to copy' },
      },
      required: ['content'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
      },
    },
    riskLevel: 'medium',        // Modifies system state
    requiresConfirmation: true,
    category: 'utility',
  },
  // ... more tools
];
```

### Complete Tool Execution Flow

```
User speaks: "Create a reminder for tomorrow at 9am"
    │
    ▼
Speech Recognition → setFinalTranscript("Create a reminder...")
    │
    ▼
SessionManager.setTranscribing() → state = 'transcribing'
    │
    ▼
SessionManager.setThinking() → state = 'thinking'
    │
    ▼
AssistantOrchestrator.handleTranscript(text)
    │
    ▼
AI Provider (e.g., AndroidLlamaProvider) receives conversation
    │
    ▼
AI responds with tool_calls: [{ toolId: 'create_reminder', args: {...} }]
    │
    ▼
Orchestrator checks if tool.requiresConfirmation
    │
    ├─── NO ─────────────────────────────────────────────────────┐
    │                                                             │
    ▼                                                             ▼
ToolExecutor.execute(toolId, args)                    Continue to TTS
    │                                                    │
    ▼                                                    │
Result returned to orchestrator                        │
    │                                                    │
    ▼                                                    │
Result added to conversation                           │
    │                                                    │
    ▼                                                    │
SessionManager.setSpeaking()                           │
    │                                                    │
    ▼                                                    ▼
TTS speaks result
    │
    ▼
SessionManager.endSession() → state = 'idle'

    ├─── YES (requires confirmation) ────────────────────────────┐
    │                                                             │
    ▼                                                             ▼
SessionManager.requestConfirmation(action)                    │
    │                                                             │
    ▼                                                             │
state = 'confirming'                                             │
    │                                                             │
    ▼                                                             ▼
UI shows ConfirmationCard                               User taps Cancel
    │                                                             │
    ▼                                                             │
User taps Confirm                                            ▼
    │                                                     state = 'idle'
    ▼                                                     Session ends
SessionManager.startExecuting() → state = 'executing'
    │
    ▼
ToolExecutor.execute(toolId, args)
    │
    ▼
Result → conversation → TTS → endSession()
```

---

## 10. Provider System: AI and Speech

The app uses a provider pattern to abstract AI and speech services, allowing different implementations (mock for testing, real for production).

### AIProvider Interface

```typescript
// packages/contracts/src/index.ts

export interface AIProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  chat(messages: ConversationTurn[]): Promise<ChatResponse>;
  streamChat(messages: ConversationTurn[], onChunk: (chunk: string) => void): Promise<void>;
  embed(text: string): Promise<number[]>;
  getModels(): Promise<ModelDescriptor[]>;
}

export interface ChatResponse {
  content: string;
  toolCalls?: ToolCall[];
  finishReason: 'stop' | 'length' | 'tool_calls' | 'error';
}
```

### MockAIProvider (for testing)

```typescript
// packages/assistant-core/src/providers/MockAIProvider.ts

import type { AIProvider, ConversationTurn, ChatResponse, ModelDescriptor } from '@private-jarvis/contracts';

export class MockAIProvider implements AIProvider {
  name = 'MockAIProvider';

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async chat(messages: ConversationTurn[]): Promise<ChatResponse> {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 500));
    
    const lastMessage = messages[messages.length - 1];
    const hasToolCall = lastMessage?.content?.toLowerCase().includes('reminder') || 
                        lastMessage?.content?.toLowerCase().includes('time') ||
                        lastMessage?.content?.toLowerCase().includes('note');

    return {
      content: `Mock response to: "${lastMessage?.content || ''}"`,
      finishReason: 'stop'
    };
  }

  async streamChat(
    messages: ConversationTurn[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const words = 'This is a mock streaming response.'.split(' ');
    for (const word of words) {
      onChunk(word + ' ');
      await new Promise(r => setTimeout(r, 100));
    }
  }

  async embed(text: string): Promise<number[]> {
    // Return random embedding vector
    return new Array(384).fill(0).map(() => Math.random());
  }

  async getModels(): Promise<ModelDescriptor[]> {
    return [{
      id: 'mock-model',
      name: 'Mock Model',
      provider: 'mock',
      contextLength: 4096,
      supportsStreaming: true,
      supportsTools: true,
      isLocal: false
    }];
  }
}
```

### SpeechProvider Interface

```typescript
// packages/contracts/src/index.ts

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

### MockSpeechProvider

```typescript
// packages/assistant-core/src/providers/MockSpeechProvider.ts

import type { SpeechProvider } from '@private-jarvis/contracts';

export class MockSpeechProvider implements SpeechProvider {
  name = 'MockSpeechProvider';
  private transcriptCallback?: (text: string, isFinal: boolean) => void;
  private isListening = false;
  private speaking = false;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async startListening(): Promise<void> {
    this.isListening = true;
  }

  async stopListening(): Promise<string> {
    this.isListening = false;
    return 'This is a mock transcript.';
  }

  // Set up callback for when transcripts are received
  onTranscript(callback: (text: string, isFinal: boolean) => void): void {
    this.transcriptCallback = callback;
    // Simulate transcript after 2 seconds
    setTimeout(() => {
      this.transcriptCallback?.('Hello, this is a test.', true);
    }, 2000);
  }

  async speak(text: string): Promise<void> {
    this.speaking = true;
    // Simulate speaking delay based on text length
    await new Promise(r => setTimeout(r, text.length * 50));
    this.speaking = false;
  }

  async stopSpeaking(): Promise<void> {
    this.speaking = false;
  }

  async isSpeaking(): Promise<boolean> {
    return this.speaking;
  }

  supportsContinuousListening(): boolean {
    return true;
  }

  supportsInterruption(): boolean {
    return true;
  }
}
```

---

## 11. Memory and Storage

### SecureStorage

Encrypted storage using MMKV:

```typescript
// packages/assistant-core/src/storage/SecureStorage.ts

import { MMKV } from 'react-native-mmkv';

// Create encrypted MMKV instance
const storage = new MMKV({
  id: 'private-jarvis-storage',
  encryptionKey: 'your-32-char-encryption-key-here',
});

export class SecureStorage {
  static set(key: string, value: any): void {
    storage.set(key, JSON.stringify(value));
  }
  
  static get<T>(key: string, defaultValue?: T): T | undefined {
    const value = storage.getString(key);
    if (!value) return defaultValue;
    try {
      return JSON.parse(value) as T;
    } catch {
      return defaultValue;
    }
  }
  
  static delete(key: string): void {
    storage.delete(key);
  }
  
  static clear(): void {
    storage.clearAll();
  }
  
  static getAllKeys(): string[] {
    return storage.getAllKeys();
  }
}

// Storage keys for different data types
export const STORAGE_KEYS = {
  CONVERSATIONS: 'conversations',
  MEMORIES: 'memories',
  PREFERENCES: 'preferences',
  TOOL_RECEIPTS: 'tool_receipts',
  SETTINGS: 'settings',
  PERMISSIONS: 'permissions',
} as const;
```

### MemoryStore

Persistent memory for facts, preferences, and relationships:

```typescript
// packages/assistant-core/src/memory/MemoryStore.ts

import { SecureStorage, STORAGE_KEYS } from '../storage/SecureStorage';
import { MemoryRecord, ConversationTurn } from '@private-jarvis/contracts';

export interface StructuredMemory {
  userProfile: UserProfile;
  devicePreferences: DevicePreferences;
  namedRelationships: NamedRelationship[];
  favoriteActions: FavoriteAction[];
  recentContext: RecentContext[];
}

export interface UserProfile {
  name?: string;
  preferredLanguage?: string;
  timezone?: string;
}

export interface DevicePreferences {
  aiMode: 'remote-preferred' | 'hybrid' | 'local-only';
  notificationsEnabled: boolean;
  voiceFeedbackEnabled: boolean;
}

export interface NamedRelationship {
  id: string;
  name: string;
  relationship: string;
  notes?: string;
}

export interface FavoriteAction {
  id: string;
  action: string;
  count: number;
  lastUsed: number;
}

export interface RecentContext {
  id: string;
  type: string;
  summary: string;
  timestamp: number;
}

export class MemoryStore {
  private memories: Map<string, MemoryRecord> = new Map();
  
  async initialize(): Promise<void> {
    // Load memories from secure storage
    const stored = SecureStorage.get<MemoryRecord[]>(STORAGE_KEYS.MEMORIES, []) ?? [];
    stored.forEach(m => this.memories.set(m.id, m));
  }
  
  async add(memory: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryRecord> {
    const record: MemoryRecord = {
      ...memory,
      id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    this.memories.set(record.id, record);
    await this.persist();
    
    return record;
  }
  
  async get(id: string): Promise<MemoryRecord | undefined> {
    return this.memories.get(id);
  }
  
  async getByType(type: MemoryRecord['type']): Promise<MemoryRecord[]> {
    return Array.from(this.memories.values()).filter(m => m.type === type);
  }
  
  async search(query: string): Promise<MemoryRecord[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.memories.values()).filter(
      m => m.content.toLowerCase().includes(lowerQuery)
    );
  }
  
  async update(id: string, updates: Partial<MemoryRecord>): Promise<MemoryRecord | undefined> {
    const existing = this.memories.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    this.memories.set(id, updated);
    await this.persist();
    
    return updated;
  }
  
  async delete(id: string): Promise<boolean> {
    const deleted = this.memories.delete(id);
    if (deleted) await this.persist();
    return deleted;
  }
  
  async clear(): Promise<void> {
    this.memories.clear();
    SecureStorage.delete(STORAGE_KEYS.MEMORIES);
  }
  
  // Get structured view of memory for AI context
  async getStructuredMemory(): Promise<StructuredMemory> {
    const facts = await this.getByType('fact');
    const preferences = await this.getByType('preference');
    const relationships = await this.getByType('relationship');
    const sessionSummaries = await this.getByType('session-summary');
    
    return {
      userProfile: {
        name: facts.find(f => f.metadata.key === 'name')?.content,
        preferredLanguage: preferences.find(p => p.metadata.key === 'language')?.content,
        timezone: preferences.find(p => p.metadata.key === 'timezone')?.content,
      },
      devicePreferences: {
        aiMode: 'remote-preferred',
        notificationsEnabled: true,
        voiceFeedbackEnabled: true,
      },
      namedRelationships: relationships.map(r => ({
        id: r.id,
        name: r.content,
        relationship: r.metadata.relationship as string || 'unknown',
      })),
      favoriteActions: [],
      recentContext: sessionSummaries.map(s => ({
        id: s.id,
        type: s.type,
        summary: s.content,
        timestamp: s.createdAt,
      })),
    };
  }
  
  // Convenience methods
  async rememberFact(key: string, value: string): Promise<void> {
    await this.add({
      type: 'fact',
      content: value,
      metadata: { key },
    });
  }
  
  async rememberPreference(key: string, value: string): Promise<void> {
    await this.add({
      type: 'preference',
      content: value,
      metadata: { key },
    });
  }
  
  private async persist(): Promise<void> {
    const arr = Array.from(this.memories.values());
    SecureStorage.set(STORAGE_KEYS.MEMORIES, arr);
  }
}
```

---

## 12. Orchestrator: Bringing It All Together

The `AssistantOrchestrator` coordinates all the components:

```typescript
// packages/assistant-core/src/orchestration/AssistantOrchestrator.ts

import type { AIProvider, SpeechProvider, ActivationSource, ConversationTurn, VoiceSessionState, ToolCall } from '@private-jarvis/contracts';
import { SessionManager } from '../session/SessionManager';
import { ToolExecutor } from '../tools/ToolExecutor';
import { MockToolRegistry } from '../tools/MockToolRegistry';
import { MockMemoryStore } from '../memory/MockMemoryStore';

export interface OrchestratorConfig {
  aiProvider: AIProvider;
  speechProvider: SpeechProvider;
  toolTimeout?: number;
  maxRetries?: number;
}

export class AssistantOrchestrator {
  private aiProvider: AIProvider;
  private speechProvider: SpeechProvider;
  private sessionManager: SessionManager;
  private toolExecutor: ToolExecutor;
  private toolRegistry: MockToolRegistry;
  private memoryStore: MockMemoryStore;
  private conversationHistory: ConversationTurn[] = [];
  private isRunning = false;

  constructor(config: OrchestratorConfig) {
    this.aiProvider = config.aiProvider;
    this.speechProvider = config.speechProvider;
    this.sessionManager = new SessionManager();
    this.toolRegistry = new MockToolRegistry();
    this.toolExecutor = new ToolExecutor({
      timeout: config.toolTimeout || 30000,
      maxRetries: config.maxRetries || 3
    });
    this.memoryStore = new MockMemoryStore();

    // Register all tools
    for (const tool of this.toolRegistry.getAllTools()) {
      this.toolExecutor.registerTool(tool);
    }

    // Set up speech callbacks
    this.setupSpeechCallbacks();
  }

  private setupSpeechCallbacks(): void {
    this.speechProvider.onTranscript((text, isFinal) => {
      if (isFinal) {
        this.handleTranscript(text);
      }
    });
  }

  private async handleTranscript(text: string): Promise<void> {
    this.sessionManager.setTranscribing();
    
    // Add user turn to history
    const userTurn: ConversationTurn = {
      id: `turn_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    
    this.conversationHistory.push(userTurn);
    this.sessionManager.setThinking();

    // Get AI response
    const response = await this.aiProvider.chat(this.conversationHistory);
    
    // Add assistant turn to history
    const assistantTurn: ConversationTurn = {
      id: `turn_${Date.now()}`,
      role: 'assistant',
      content: response.content,
      timestamp: Date.now(),
      toolCalls: response.toolCalls
    };
    
    this.conversationHistory.push(assistantTurn);
    
    // Execute any tool calls
    if (response.toolCalls && response.toolCalls.length > 0) {
      await this.executeTools(response.toolCalls);
    }

    // Speak the response
    this.sessionManager.setSpeaking();
    await this.speechProvider.speak(response.content);
    await this.sessionManager.endSession();
  }

  private async executeTools(toolCalls: ToolCall[]): Promise<void> {
    for (const toolCall of toolCalls) {
      this.sessionManager.setExecuting();
      const receipt = await this.toolExecutor.execute(toolCall);
      
      // Add tool result to conversation
      const resultTurn: ConversationTurn = {
        id: `turn_${Date.now()}`,
        role: 'assistant',
        content: `Tool ${toolCall.toolId} result: ${JSON.stringify(receipt.output || receipt.error)}`,
        timestamp: Date.now()
      };
      this.conversationHistory.push(resultTurn);
    }
  }

  async start(source: ActivationSource): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    
    await this.sessionManager.startSession(source);
    await this.speechProvider.startListening();
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    
    await this.speechProvider.stopListening();
    await this.sessionManager.endSession();
    this.isRunning = false;
  }

  async speak(text: string): Promise<void> {
    await this.speechProvider.speak(text);
  }

  async processTextInput(text: string): Promise<string> {
    await this.sessionManager.startSession('push-to-talk');
    await this.handleTranscript(text);
    const lastResponse = this.conversationHistory[this.conversationHistory.length - 1];
    return lastResponse?.content || '';
  }

  getState(): VoiceSessionState {
    return this.sessionManager.getState();
  }

  onStateChange(callback: (state: VoiceSessionState) => void): () => void {
    return this.sessionManager.onStateChange(callback);
  }

  getConversationHistory(): ConversationTurn[] {
    return [...this.conversationHistory];
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }

  getMemoryStore(): MockMemoryStore {
    return this.memoryStore;
  }

  getToolRegistry(): MockToolRegistry {
    return this.toolRegistry;
  }
}
```

---

## 13. Privacy and Security

### PrivacyManager

Handles privacy settings and data management:

```typescript
// packages/assistant-core/src/privacy/PrivacyManager.ts

import { SecureStorage, STORAGE_KEYS } from '../storage/SecureStorage';

export interface PrivacySettings {
  privacyMode: boolean;
  cloudSyncEnabled: boolean;
  shareAnalytics: boolean;
  remoteLLMEnabled: boolean;
  localLLMEnabled: boolean;
  dataRetentionDays: number;
}

export interface DataSummary {
  conversations: number;
  memories: number;
  preferences: number;
  toolReceipts: number;
}

export class PrivacyManager {
  private settings: PrivacySettings = {
    privacyMode: false,
    cloudSyncEnabled: false,
    shareAnalytics: false,
    remoteLLMEnabled: true,
    localLLMEnabled: true,
    dataRetentionDays: 30,
  };
  
  async initialize(): Promise<void> {
    const stored = SecureStorage.get<PrivacySettings>(STORAGE_KEYS.SETTINGS);
    if (stored) {
      this.settings = { ...this.settings, ...stored };
    }
  }
  
  getSettings(): PrivacySettings {
    return { ...this.settings };
  }
  
  async updateSettings(updates: Partial<PrivacySettings>): Promise<void> {
    this.settings = { ...this.settings, ...updates };
    SecureStorage.set(STORAGE_KEYS.SETTINGS, this.settings);
  }
  
  async enablePrivacyMode(): Promise<void> {
    await this.updateSettings({ 
      privacyMode: true,
      cloudSyncEnabled: false,
      shareAnalytics: false,
      remoteLLMEnabled: false,  // Disable cloud features
    });
  }
  
  async disablePrivacyMode(): Promise<void> {
    await this.updateSettings({ privacyMode: false });
  }
  
  isPrivacyModeEnabled(): boolean {
    return this.settings.privacyMode;
  }
  
  async getDataSummary(): Promise<DataSummary> {
    const conversations = SecureStorage.get(STORAGE_KEYS.CONVERSATIONS, []);
    const memories = SecureStorage.get(STORAGE_KEYS.MEMORIES, []);
    const preferences = SecureStorage.get(STORAGE_KEYS.PREFERENCES, []);
    const toolReceipts = SecureStorage.get(STORAGE_KEYS.TOOL_RECEIPTS, []);
    
    return {
      conversations: (conversations as any[]).length,
      memories: (memories as any[]).length,
      preferences: (preferences as any[]).length,
      toolReceipts: (toolReceipts as any[]).length,
    };
  }
  
  async exportAllData(): Promise<string> {
    const data = {
      conversations: SecureStorage.get(STORAGE_KEYS.CONVERSATIONS, []),
      memories: SecureStorage.get(STORAGE_KEYS.MEMORIES, []),
      preferences: SecureStorage.get(STORAGE_KEYS.PREFERENCES, []),
      toolReceipts: SecureStorage.get(STORAGE_KEYS.TOOL_RECEIPTS, []),
      settings: this.settings,
      exportedAt: new Date().toISOString(),
    };
    
    return JSON.stringify(data, null, 2);
  }
  
  async deleteAllData(): Promise<void> {
    SecureStorage.clear();
    this.settings = {
      privacyMode: false,
      cloudSyncEnabled: false,
      shareAnalytics: false,
      remoteLLMEnabled: true,
      localLLMEnabled: true,
      dataRetentionDays: 30,
    };
    SecureStorage.set(STORAGE_KEYS.SETTINGS, this.settings);
  }
  
  async deleteConversation(id: string): Promise<void> {
    const conversations = SecureStorage.get<any[]>(STORAGE_KEYS.CONVERSATIONS, []) ?? [];
    const filtered = conversations.filter(c => c.id !== id);
    SecureStorage.set(STORAGE_KEYS.CONVERSATIONS, filtered);
  }
}
```

### CrashProtection

Error handling and logging:

```typescript
// packages/assistant-core/src/error/CrashProtection.ts

import { NativeModules, Platform } from 'react-native';

interface ErrorLog {
  timestamp: number;
  name: string;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
}

export class CrashProtection {
  private static instance: CrashProtection;
  private errorLogs: ErrorLog[] = [];
  private maxLogs = 100;

  static getInstance(): CrashProtection {
    if (!CrashProtection.instance) {
      CrashProtection.instance = new CrashProtection();
    }
    return CrashProtection.instance;
  }

  initialize(): void {
    if (typeof window !== 'undefined') {
      // Capture uncaught errors
      window.addEventListener('error', this.handleError.bind(this));
      // Capture unhandled promise rejections
      window.addEventListener('unhandledrejection', this.handleRejection.bind(this));
    }
  }

  private handleError(event: ErrorEvent): void {
    const errorLog: ErrorLog = {
      timestamp: Date.now(),
      name: 'UncaughtError',
      message: event.message,
      stack: event.error?.stack,
      context: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    };

    this.log(errorLog);
    this.reportToNative(errorLog);
  }

  private handleRejection(event: PromiseRejectionEvent): void {
    const errorLog: ErrorLog = {
      timestamp: Date.now(),
      name: 'UnhandledPromiseRejection',
      message: event.reason?.message || String(event.reason),
      stack: event.reason?.stack,
    };

    this.log(errorLog);
    this.reportToNative(errorLog);
  }

  log(errorLog: ErrorLog): void {
    this.errorLogs.push(errorLog);

    if (this.errorLogs.length > this.maxLogs) {
      this.errorLogs = this.errorLogs.slice(-this.maxLogs);
    }

    console.error('[CrashProtection]', errorLog);
  }

  getErrorLogs(): ErrorLog[] {
    return [...this.errorLogs];
  }

  clearLogs(): void {
    this.errorLogs = [];
  }

  private reportToNative(errorLog: ErrorLog): void {
    // On Android, report to native crash reporter
    if (Platform.OS === 'android' && NativeModules.CrashReporter) {
      NativeModules.CrashReporter.reportError(JSON.stringify(errorLog));
    }
  }

  async getReplayableLogs(sessionId: string): Promise<string> {
    const sessionLogs = this.errorLogs.filter(
      (log) => log.context?.sessionId === sessionId
    );

    return JSON.stringify(sessionLogs, null, 2);
  }
}

export const crashProtection = CrashProtection.getInstance();
crashProtection.initialize();
```

---

## 14. Configuration and Feature Flags

### Runtime Configuration

```typescript
// packages/config/src/config.ts

import { AssistantRuntimeConfig, CapabilityMatrix } from '@private-jarvis/contracts';
import { getCapabilitiesForPlatform, getCurrentPlatform } from './capabilities';

export const DEFAULT_RUNTIME_CONFIG: AssistantRuntimeConfig = {
  mode: 'remote-preferred',     // Try remote first, fall back to local
  serverUrl: process.env.SERVER_URL || 'https://api.privatejarvis.ai',
  apiKey: process.env.API_KEY || '',
  preferredModel: process.env.PREFERRED_MODEL || 'gpt-4o',
  timeout: parseInt(process.env.TIMEOUT || '30000', 10),
  capabilities: getCapabilitiesForPlatform(getCurrentPlatform()),
};

export function parseEnvironmentConfig(): Partial<AssistantRuntimeConfig> {
  const config: Partial<AssistantRuntimeConfig> = {};

  if (process.env.SERVER_URL) {
    config.serverUrl = process.env.SERVER_URL;
  }
  if (process.env.API_KEY) {
    config.apiKey = process.env.API_KEY;
  }
  if (process.env.PREFERRED_MODEL) {
    config.preferredModel = process.env.PREFERRED_MODEL;
  }
  if (process.env.TIMEOUT) {
    const timeout = parseInt(process.env.TIMEOUT, 10);
    if (!isNaN(timeout)) {
      config.timeout = timeout;
    }
  }
  if (process.env.MODE) {
    const mode = process.env.MODE;
    if (mode === 'remote-preferred' || mode === 'hybrid' || mode === 'local-only') {
      config.mode = mode;
    }
  }

  return config;
}

export function mergeConfig(
  defaults: AssistantRuntimeConfig,
  overrides: Partial<AssistantRuntimeConfig>
): AssistantRuntimeConfig {
  return {
    ...defaults,
    ...overrides,
    capabilities: overrides.capabilities || defaults.capabilities,
  };
}

export function getRuntimeConfig(): AssistantRuntimeConfig {
  const envConfig = parseEnvironmentConfig();
  return mergeConfig(DEFAULT_RUNTIME_CONFIG, envConfig);
}
```

### Feature Flags

```typescript
// packages/config/src/featureFlags.ts

import { CapabilityMatrix } from '@private-jarvis/contracts';
import { Platform, getCapabilitiesForPlatform, getCurrentPlatform } from './capabilities';

export const FEATURE_FLAGS = {
  remoteLLM: 'remoteLLM',
  localLLM: 'localLLM',
  assistantRole: 'assistantRole',
  screenContext: 'screenContext',
  accessibilityRead: 'accessibilityRead',
  accessibilityExec: 'accessibilityExec',
  wakeWord: 'wakeWord',
  iosShortcuts: 'iosShortcuts',
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

export interface FeatureFlags {
  remoteLLM: boolean;
  localLLM: boolean;
  assistantRole: boolean;
  screenContext: boolean;
  accessibilityRead: boolean;
  accessibilityExec: boolean;
  wakeWord: boolean;
  iosShortcuts: boolean;
}

let featureFlagsCache: FeatureFlags | null = null;

function getDefaultFlags(platform: Platform): FeatureFlags {
  const capabilities = getCapabilitiesForPlatform(platform);
  return {
    remoteLLM: capabilities.remoteLLM,
    localLLM: capabilities.localLLM,
    assistantRole: capabilities.assistantRole,
    screenContext: capabilities.screenContext,
    accessibilityRead: capabilities.accessibilityRead,
    accessibilityExec: capabilities.accessibilityExec,
    wakeWord: capabilities.wakeWord,
    iosShortcuts: capabilities.iosShortcuts,
  };
}

function parseEnvFlag(envVar: string | undefined, defaultValue: boolean): boolean {
  if (envVar === 'true') return true;
  if (envVar === 'false') return false;
  return defaultValue;
}

export function getFeatureFlags(): FeatureFlags {
  if (featureFlagsCache) {
    return featureFlagsCache;
  }

  const platform = getCurrentPlatform();
  const defaults = getDefaultFlags(platform);

  featureFlagsCache = {
    remoteLLM: parseEnvFlag(process.env.REMOTE_LLM, defaults.remoteLLM),
    localLLM: parseEnvFlag(process.env.LOCAL_LLM, defaults.localLLM),
    assistantRole: parseEnvFlag(process.env.ASSISTANT_ROLE, defaults.assistantRole),
    screenContext: parseEnvFlag(process.env.SCREEN_CONTEXT, defaults.screenContext),
    accessibilityRead: parseEnvFlag(process.env.ACCESSIBILITY_READ, defaults.accessibilityRead),
    accessibilityExec: parseEnvFlag(process.env.ACCESSIBILITY_EXEC, defaults.accessibilityExec),
    wakeWord: parseEnvFlag(process.env.WAKE_WORD, defaults.wakeWord),
    iosShortcuts: parseEnvFlag(process.env.IOS_SHORTCUTS, defaults.iosShortcuts),
  };

  return featureFlagsCache;
}

export function isAndroid(): boolean {
  return getCurrentPlatform() === 'android';
}

export function isIOS(): boolean {
  return getCurrentPlatform() === 'ios';
}
```

### Platform Capabilities

```typescript
// packages/config/src/capabilities.ts

import { CapabilityMatrix } from '@private-jarvis/contracts';

export type Platform = 'android' | 'ios';

export const ANDROID_DEFAULT_CAPABILITIES: CapabilityMatrix = {
  remoteLLM: true,       // Can use remote APIs
  localLLM: true,        // Can load local GGUF models
  assistantRole: true,   // Can be set as system assistant
  screenContext: true,   // Can read screen content
  accessibilityRead: false,  // Accessibility service not implemented
  accessibilityExec: false,
  wakeWord: false,       // Wake word detection not implemented
  iosShortcuts: false,   // iOS-specific feature
};

export const IOS_DEFAULT_CAPABILITIES: CapabilityMatrix = {
  remoteLLM: true,
  localLLM: false,       // iOS sandboxing prevents local models
  assistantRole: false,
  screenContext: false,
  accessibilityRead: false,
  accessibilityExec: false,
  wakeWord: false,
  iosShortcuts: true,    // Can integrate with Siri Shortcuts
};

export function getCapabilitiesForPlatform(platform: Platform): CapabilityMatrix {
  return platform === 'android' ? ANDROID_DEFAULT_CAPABILITIES : IOS_DEFAULT_CAPABILITIES;
}

export function getCurrentPlatform(): Platform {
  if (typeof process === 'undefined' || !process.env.PLATFORM) {
    return 'android';  // Default to Android
  }
  return process.env.PLATFORM === 'ios' ? 'ios' : 'android';
}
```

---

## 15. Complete User Interaction Flow

The following diagram shows a complete user interaction from opening the app to hearing the response:

```
═══════════════════════════════════════════════════════════════════════════════
                         USER OPENS JARVIS ASSISTANT
═══════════════════════════════════════════════════════════════════════════════

ANDROID (VoiceInteractionService):
    │
    ├── User long-presses home button or swipes up
    │
    ├── System invokes VoiceInteractionService
    │
    ├── Service creates JarvisAssistantActivity
    │
    └── Activity initializes ReactRootView

iOS (App Intents / Siri):
    │
    ├── User invokes Siri shortcut
    │
    ├── App Intent triggered
    │
    └── App opens to assistant UI

───────────────────────────────────────────────────────────────────────────────

REACT NATIVE INITIALIZATION:
    │
    ├── JavaScript bundle loads
    │
    ├── AppRegistry.registerComponent() called
    │
    ├── App component renders
    │
    ├── SafeAreaProvider initializes
    │
    └── AssistantHomeScreen (or navigation root) renders

═══════════════════════════════════════════════════════════════════════════════
                              USER TAPS MIC BUTTON
═══════════════════════════════════════════════════════════════════════════════

UI LAYER:
    │
    ├── User taps MicButton in 'idle' state
    │
    ├── onPress handler calls startSession()
    │
    └── useVoiceSession.startSession('push-to-talk') called

SESSION MANAGER:
    │
    ├── startSession() creates sessionId
    │
    ├── Events array cleared
    │
    ├── transition('arming') called
    │       │
    │       └─► state = 'arming'
    │           │
    │           └─► listeners notified → UI re-renders
    │               │
    │               └─► VoiceStateIndicator shows "Arming..."
    │               └─► MicButton shows yellow (arming color)
    │
    ├── await setTimeout(300ms) for mic warmup
    │
    └── transition('listening') called
            │
            └─► state = 'listening'
                │
                └─► listeners notified → UI re-renders
                    │
                    └─► VoiceStateIndicator shows "Listening"
                    └─► MicButton shows green (listening color)
                    └─► Pulse ring animation starts

SPEECH PROVIDER:
    │
    ├── startListening() called
    │
    ├── Native speech recognition starts (platform-specific)
    │
    └── Partial transcripts sent via onTranscript callback

═══════════════════════════════════════════════════════════════════════════════
                          USER SPEAKS AND STOPS
═══════════════════════════════════════════════════════════════════════════════

SPEECH RECOGNITION:
    │
    ├── User speaks: "What's the weather like today?"
    │
    ├── Intermediate results sent via onTranscript(text, isFinal=false)
    │       │
    │       └─► setPartialTranscript(text) called
    │           │
    │           └─► listeners notified → UI updates with live transcript
    │
    └── Final transcript ready
            │
            └─► onTranscript(text, isFinal=true) called

SESSION MANAGER:
    │
    ├── setFinalTranscript(text) called
    │       │
    │       ├─► currentTranscript = text
    │       │
    │       └─► transition('transcribing') called
    │           │
    │           └─► state = 'transcribing'
    │               │
    │               └─► listeners notified → UI shows "Transcribing..."
    │
    └─► SessionManager notifies orchestrator (via hook callback)

═══════════════════════════════════════════════════════════════════════════════
                            AI PROCESSES REQUEST
═══════════════════════════════════════════════════════════════════════════════

ORCHESTRATOR (handleTranscript):
    │
    ├── userTurn added to conversationHistory
    │
    ├── transition('thinking') called
    │       │
    │       └─► UI shows "Thinking..."
    │
    ├── aiProvider.chat(conversationHistory) called
    │
    └─► AI response received:
        │
        ├─► content: "The weather today is sunny with a high of 72°F."
        │
        └─► toolCalls: [] (no tools needed for this query)

CONVERSATION HISTORY UPDATED:
    │
    ├─► assistantTurn added to conversationHistory
    │
    ├─► No tool calls to execute
    │
    └─► Ready to speak response

═══════════════════════════════════════════════════════════════════════════════
                         AI RESPONSE SPOKEN VIA TTS
═══════════════════════════════════════════════════════════════════════════════

ORCHESTRATOR:
    │
    ├─► transition('speaking') called
    │       │
    │       └─► UI shows "Speaking" with orange indicator
    │
    └─► speechProvider.speak(response.content) called

TEXT-TO-SPEECH:
    │
    ├─► TTS engine converts text to speech
    │
    ├─► Audio plays through device speaker
    │
    └─► When complete, promise resolves

ORCHESTRATOR (continued):
    │
    └─► await sessionManager.endSession() called
            │
            └─► transition('idle') called
                │
                └─► state = 'idle'
                    │
                    └─► UI returns to ready state
                    └─► Transcript cleared or saved to history

═══════════════════════════════════════════════════════════════════════════════
                      ALTERNATIVE FLOW: TOOL EXECUTION
═══════════════════════════════════════════════════════════════════════════════

USER SAYS: "Create a reminder for tomorrow at 9am"

    │
    ├─► Speech recognized → setFinalTranscript()
    │
    └─► Orchestrator.handleTranscript() runs

AI RESPONSE WITH TOOL CALL:
    │
    ├─► response.toolCalls = [{
    │       toolId: 'create_reminder',
    │       arguments: { title: 'Meeting', time: '2024-01-15T09:00:00' }
    │   }]
    │
    └─► Orchestrator checks tool.requiresConfirmation

TOOL REQUIRES CONFIRMATION (medium/high risk):
    │
    ├─► transition('confirming') called
    │       │
    │       └─► UI shows ConfirmationCard
    │           │
    │           ├─► Title: "Create Reminder"
    │           ├─► Description: "This will create a reminder for tomorrow at 9am"
    │           └─► Risk level: medium (yellow)
    │
    └─► await sessionManager.requestConfirmation(action)

USER TAPS CONFIRM:
    │
    ├─► startExecuting() called
    │       │
    │       └─► state = 'executing'
    │
    └─► toolExecutor.execute(toolCall) runs
            │
            ├─► create_reminder tool executes
            │
            └─► ExecutionReceipt returned

TOOL RESULT:
    │
    ├─► Result added to conversation
    │
    ├─► Response to user: "I've created your reminder for tomorrow at 9am."
    │
    ├─► transition('speaking')
    │
    └─► TTS speaks confirmation
```

---

## Package Exports

### @private-jarvis/contracts

All shared TypeScript interfaces:

```typescript
// packages/contracts/src/index.ts

// Types exported:
export type VoiceSessionState = 'idle' | 'arming' | 'listening' | 'transcribing' | 'thinking' | 'speaking' | 'confirming' | 'executing' | 'interrupted' | 'failed';
export type ActivationSource = 'push-to-talk' | 'wake-word' | 'assistant-role' | 'notification-action' | 'quick-settings' | 'ios-shortcut' | 'siri' | 'app-intent';
export type MemoryRecordType = 'fact' | 'preference' | 'relationship' | 'conversation' | 'session-summary';

// Interfaces exported:
export interface ToolDefinition { ... }
export interface ToolCall { ... }
export interface ExecutionReceipt { ... }
export interface MemoryRecord { ... }
export interface ConversationTurn { ... }
export interface ModelDescriptor { ... }
export interface AIProvider { ... }
export interface SpeechProvider { ... }
export interface AssistantRuntimeConfig { ... }
export interface CapabilityMatrix { ... }
// ... and more
```

### @private-jarvis/assistant-core

Core business logic:

```typescript
// packages/assistant-core/src/index.ts

export { SessionManager, type SessionEvent } from './session/SessionManager';
export { MockAIProvider } from './providers/MockAIProvider';
export { MockSpeechProvider } from './providers/MockSpeechProvider';
export { ToolExecutor } from './tools/ToolExecutor';
export { MockToolRegistry } from './tools/MockToolRegistry';
export { MockMemoryStore } from './memory/MockMemoryStore';
export { AssistantOrchestrator } from './orchestration/AssistantOrchestrator';
```

### @private-jarvis/ui

Reusable UI components:

```typescript
// packages/ui/src/index.ts

export * from './tokens';                    // colors, typography, spacing, etc.
export { theme, ThemeProvider, useTheme } from './theme';
export * from './components';                // MicButton, VoiceStateIndicator, etc.
export * from './types/voice';
export { useVoiceSession } from './hooks/useVoiceSession';
```

### @private-jarvis/config

Configuration and feature flags:

```typescript
// packages/config/src/index.ts

export { DEFAULT_RUNTIME_CONFIG, getRuntimeConfig, parseEnvironmentConfig } from './config';
export { FEATURE_FLAGS, getFeatureFlags, setFeatureFlag, isAndroid, isIOS } from './featureFlags';
export { getCapabilitiesForPlatform, getCurrentPlatform } from './capabilities';
```

---

## Summary

Private Jarvis is a sophisticated voice AI assistant built with React Native. The architecture follows these key principles:

1. **State Machine Pattern**: `SessionManager` implements a clear state machine that ensures predictable voice flow and enables proper UI state management.

2. **Provider Pattern**: AI and speech services are abstracted behind interfaces, allowing easy swapping between mock implementations for testing and real implementations for production.

3. **Hook-based State Management**: `useVoiceSession` bridges the gap between the class-based SessionManager and React's component model, enabling reactive UI updates.

4. **Native Bridge**: Platform-specific capabilities (local LLM inference, speech recognition, TTS) are accessed through native modules that communicate with JavaScript via promises and events.

5. **Tool System**: A flexible tool registry and executor pattern allows the AI to take actions beyond simple text generation, with confirmation dialogs for sensitive operations.

6. **Privacy-First**: Encrypted storage, explicit data management, and privacy modes ensure user data stays protected.

7. **Configuration System**: Feature flags and capability matrices allow the app to adapt to different platforms and deployment scenarios.

This architecture provides a solid foundation for a production voice assistant while maintaining testability and flexibility for future enhancements.
