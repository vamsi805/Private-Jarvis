# Private Jarvis - Architecture Overview

## Introduction

Private Jarvis is an Android-first private AI assistant built with React Native (bare workflow) using TypeScript. The app is designed as a voice-first assistant similar to Google's Gemini, with features like push-to-talk, live transcription, spoken replies, and device automation.

## Core Architecture Principles

### 1. Monorepo Structure
The project uses a pnpm + Turborepo monorepo with the following structure:
- `apps/mobile` - React Native bare app (Android + iOS)
- `packages/assistant-core` - Orchestration, session state, tools, memory
- `packages/contracts` - All shared TypeScript interfaces
- `packages/ui` - Design tokens, components
- `packages/config` - Feature flags, capabilities
- `services/llm-gateway` - Self-hosted Ollama service

### 2. Platform Abstraction
- **Shared Code (~70-80%)**: UI, state management, routing, memory rules, tool contracts, settings
- **Platform-Specific**: Speech, local inference, assistant activation, automation

### 3. Feature Flags
All features are gated behind flags:
- `remoteLLM` - Use remote LLM
- `localLLM` - Use local LLM  
- `assistantRole` - Android assistant role
- `screenContext` - Screen context reading
- `accessibilityRead` - Read via accessibility
- `accessibilityExec` - Execute via accessibility
- `wakeWord` - Wake word detection
- `iosShortcuts` - iOS shortcuts integration

### 4. Two Release Tracks
- **private-alpha**: Full features (assistant role, screen context, accessibility)
- **store-safe**: Google Play compliant (no automation-heavy features)

## Data Flow

```
User Input (Voice/Text)
        ↓
┌─────────────────────────────┐
│   SessionManager            │ ← Voice state machine
│   (idle→listening→thinking)│
└─────────────────────────────┘
        ↓
┌─────────────────────────────┐
│   AI Provider              │
│   (Remote Ollama / Local)  │
└─────────────────────────────┘
        ↓
┌─────────────────────────────┐
│   Tool Planner             │
│   (Maps intent to tools)   │
└─────────────────────────────┘
        ↓
┌─────────────────────────────┐
│   Tool Registry            │
│   (12 deterministic tools)│
└─────────────────────────────┘
        ↓
┌─────────────────────────────┐
│   Confirmation UI          │
│   (Risk-based gating)      │
└─────────────────────────────┘
        ↓
┌─────────────────────────────┐
│   Execution & Receipt      │
│   (Results stored)         │
└─────────────────────────────┘
```

## Voice Session State Machine

The assistant follows this state flow:

1. **idle** - Not active, waiting for user
2. **arming** - Activating microphone (300ms delay)
3. **listening** - Capturing audio
4. **transcribing** - Converting speech to text
5. **thinking** - Processing with AI
6. **speaking** - TTS output
7. **confirming** - Awaiting user confirmation for actions
8. **executing** - Running tool actions
9. **interrupted** - User cancelled
10. **failed** - Error occurred

## Security Model

### Risk Levels
- **Low** - Direct execution (get_time, search_notes)
- **Medium** - Requires confirmation (create_reminder, launch_app)
- **High** - Requires second confirmation
- **Critical** - Requires biometric auth

### Privacy Features
- Encrypted MMKV storage
- Privacy mode (disables all cloud features)
- Data export/delete functionality
- No remote inference in privacy mode

## Platform Integration

### Android
- VoiceInteractionService for assistant role
- Quick Settings tile
- Notification actions
- Wake word service (placeholder)
- Llama.cpp for local inference

### iOS
- App Intents & Shortcuts
- Siri integration
- Action Button support
- Keychain for secure storage

## Build System

### Gradle Flavors (Android)
- `privateAlpha` - All features enabled
- `storeSafe` - Policy-compliant features only

### iOS Configurations
- PrivateAlpha - Debug/Release with all features
- StoreSafe - Debug/Release with limited features
