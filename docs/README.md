# Private Jarvis - Documentation Index

## Quick Start

1. [Architecture Overview](architecture/OVERVIEW.md) - High-level architecture
2. [API Reference](api/REFERENCE.md) - Public APIs and interfaces

## Packages

- [Contracts](packages/CONTRACTS.md) - TypeScript interfaces
- [Config](packages/CONFIG.md) - Feature flags and capabilities
- [UI](packages/UI.md) - Design system and components
- [Assistant-Core](packages/ASSISTANT_CORE.md) - Core logic and state

## Services

- [LLM Gateway](services/LLM_GATEWAY.md) - Ollama API proxy

## Platform-Specific

- [Android](android/ANDROID.md) - VoiceInteractionService, native modules
- [iOS](ios/IOS.md) - App Intents, Siri, Shortcuts

---

## Documentation Structure

```
docs/
├── architecture/
│   └── OVERVIEW.md          # Architecture overview
├── packages/
│   ├── CONTRACTS.md         # TypeScript interfaces
│   ├── CONFIG.md            # Feature flags
│   ├── UI.md               # Design system
│   └── ASSISTANT_CORE.md   # Core logic
├── services/
│   └── LLM_GATEWAY.md      # Ollama service
├── android/
│   └── ANDROID.md          # Android implementation
├── ios/
│   └── IOS.md              # iOS implementation
├── api/
│   └── REFERENCE.md        # API reference
└── README.md               # This file
```

---

## Reading Guide

### For Developers New to the Project
1. Start with [Architecture Overview](architecture/OVERVIEW.md)
2. Read [Contracts](packages/CONTRACTS.md) to understand types
3. Review [API Reference](api/REFERENCE.md) for usage

### For Frontend Development
1. [UI Package](packages/UI.md) for components
2. [Config Package](packages/CONFIG.md) for feature flags

### For Backend/ML Integration
1. [LLM Gateway](services/LLM_GATEWAY.md) for API
2. [Assistant-Core](packages/ASSISTANT_CORE.md) for provider integration

### For Native Android Development
1. [Android Documentation](android/ANDROID.md)
2. Review VoiceInteractionService implementation

### For Native iOS Development
1. [iOS Documentation](ios/IOS.md)
2. Review JarvisSpeech implementation

---

## Key Concepts

### Voice Session Flow
```
idle → arming → listening → transcribing → thinking → speaking → idle
                    ↓                    ↓
              interrupted            confirming
                    ↓                    ↓
                  idle ←──────────── failed
```

### Tool Execution
```
AI Response → Parse Tools → Risk Assessment → Confirmation → Execute → Receipt
```

### Data Flow
```
User Voice → Speech Provider → Transcript → AI Provider → Response → TTS → User
                                      ↓
                               Tool Registry
                                      ↓
                                Execution
```

---

## External Resources

- [React Native Documentation](https://reactnative.dev/)
- [Android VoiceInteractionService](https://developer.android.com/reference/android/service/voice/VoiceInteractionService)
- [iOS App Intents](https://developer.apple.com/documentation/AppIntents)
- [Ollama Documentation](https://github.com/ollama/ollama)
- [Llama.cpp](https://github.com/ggerganov/llama.cpp)

---

## Contributing

When modifying code, please update corresponding documentation:
- New APIs → Update REFERENCE.md
- New components → Update UI.md
- New Android code → Update ANDROID.md
- New iOS code → Update IOS.md
- New features → Update OVERVIEW.md
