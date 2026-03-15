# Private Jarvis Execution Backlog

## Summary
- Build `Private Jarvis` as an `Android-first private alpha` using a `React Native + TypeScript` bare app with native `Kotlin` and `Swift` bridges. Keep the product cross-platform, but treat Android as the flagship assistant platform because Android exposes an assistant role and `VoiceInteractionService`, while iOS should use `App Intents`, `App Shortcuts`, Siri, Spotlight, and the Action Button for its supported system entry points. This iOS scope limit is an implementation inference from Apple’s documented app-integration surfaces. ([developer.android.com](https://developer.android.com/reference/android/service/voice/VoiceInteractionService?utm_source=openai))
- Keep one shared codebase target of roughly `70-80%`: assistant UI, state, routing, memory rules, tool contracts, and settings are shared; speech, local inference, assistant activation, and automation are native per platform.
- Define v1 as a `Gemini-like voice-first assistant sheet`: push-to-talk first, live transcript, spoken replies, follow-up turns, visible execution steps, and safe device actions.
- Do not optimize for a public Play/App Store launch in the first build. Google Play’s current accessibility rules prohibit autonomous initiation/planning/execution through the Accessibility API and require disclosure/consent for non-accessibility-tool uses, so any automation-heavy assistant should stay in a private-alpha flavor until a separate store-safe variant is designed. ([support.google.com](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en-GB))

## Global Rules For The Implementing Agent
- Use `React Native bare workflow`; do not use Expo managed workflow.
- Use `pnpm + Turborepo`.
- Create these top-level packages on day one: `apps/mobile`, `packages/assistant-core`, `packages/contracts`, `packages/ui`, `packages/config`, `services/llm-gateway`.
- Add feature flags on day one: `remoteLLM`, `localLLM`, `assistantRole`, `screenContext`, `accessibilityRead`, `accessibilityExec`, `wakeWord`, `iosShortcuts`.
- Add a `CapabilityMatrix` on day one so unsupported features are hidden, not broken.
- Keep two long-term release tracks in mind from the start: `private-alpha` and `store-safe`.
- Do not start with accessibility execution.
- Do not start with wake word.
- Do not start with semantic memory.
- Do not promise Android-level automation on iOS.

## Phase 0 — Foundation And Contracts

### Tasks
- Create the monorepo and wire Android and iOS builds under one React Native app.
- Turn on the React Native new architecture from the start.
- Create `assistant-core` for orchestration, session state, routing, tool planning, and memory selection.
- Create `contracts` for all shared types.
- Create `ui` for tokens, components, and motion primitives.
- Create `config` for environment parsing, feature flags, and capability defaults.
- Create mocked `AIProvider`, `SpeechProvider`, and `ToolExecutor` implementations so the rest of the app can be built before native integrations exist.
- Define these shared contracts before any feature work starts: `CapabilityMatrix`, `AssistantRuntimeConfig`, `AssistantSessionState`, `ActivationSource`, `AIProvider`, `SpeechProvider`, `ToolDefinition`, `ToolCall`, `ActionPlan`, `ExecutionReceipt`, `MemoryRecord`, `ConversationTurn`, `ModelDescriptor`.

### Deliverables
- Android and iOS both boot into the same shell app.
- Shared packages compile independently.
- A mocked assistant session can be started from a button and complete a fake request/reply cycle.

### Exit Gate
- No real AI, speech, or tool logic exists yet, but the architecture is fixed and reusable.

## Phase 1 — Product Shell And UI System

### Tasks
- Use the `frontend-design` skill as the primary UI guide.
- Lock one design direction before building screens: `quiet cockpit`.
- Define tokens for color, type, spacing, radii, elevation, motion, voice states, risk states, and permission states.
- Build the core surfaces with mock data only: onboarding, permission center, assistant home, conversation view, model manager, privacy dashboard, execution history, settings.
- Build reusable components: assistant sheet, transcript rows, voice waveform, typing stream, model badge, privacy badge, confirmation card, receipt card, capability warning, disabled-feature banner.
- Make the main assistant surface feel like a system assistant, not a messaging app clone.
- Ensure every screen has empty, loading, denied-permission, offline, and failure states.

### Deliverables
- A fully navigable mobile product shell.
- A design system package other phases can consume without redesigning components.

### Exit Gate
- The app looks intentional and complete even though all providers are still mocked.

## Phase 2 — Shared Voice Session Engine

### Tasks
- Build a single state machine with these states: `idle`, `arming`, `listening`, `transcribing`, `thinking`, `speaking`, `confirming`, `executing`, `interrupted`, `failed`.
- Add a shared `SpeechProvider` interface.
- Implement native Android and iOS speech bridges behind the same contract.
- Use push-to-talk as the only required activation mode for this phase.
- Add interim transcript events so text appears live.
- Add cancel, interrupt, retry, and follow-up-turn behavior.
- Add spoken output with interruption support.
- Persist session timeline events so the UI can always explain what happened.

### Deliverables
- A user can tap the mic, speak, see partial transcript text, cancel, and hear a mocked spoken response.

### Exit Gate
- Voice UX is stable enough that real models can be plugged in without redesigning the session flow.

## Phase 3 — Remote AI Path First

### Tasks
- Build `services/llm-gateway` as a thin self-hosted service.
- Implement `/v1/chat/completions`, `/v1/embeddings`, `/v1/models`, and `/health`.
- Normalize Ollama first; keep the mobile contract OpenAI-compatible so the backend can later swap to vLLM or TGI without app changes.
- Add streaming token support, tool-call events, structured errors, retries, and cancellation.
- Add secure config for `serverUrl`, `apiKey`, timeout, and preferred model.
- Add app modes: `remote-preferred`, `hybrid`, `local-only`. Only `remote-preferred` must be fully production-ready in this phase.
- Wire the conversation UI to stream live tokens into the transcript.

### Deliverables
- The mobile app can run a full real conversation against the self-hosted backend.

### Exit Gate
- The assistant is genuinely usable before local model work starts.

## Phase 4 — Local Model Path On Android

### Tasks
- Implement `AIProvider` over `llama.cpp` on Android first.
- Add a model manager with downloadable GGUF models, checksum validation, progress UI, pause/resume, delete, and storage accounting.
- Start with two local models: one default general model and one smaller fallback model for weak devices.
- Add first-run device profiling: RAM class, free storage, ABI, thermal state.
- Add warmup, streaming tokens, cancellation, crash recovery, and OOM handling.
- Implement a simple routing policy, not an ML classifier: use local for short deterministic tasks, basic summaries, and tool planning; use remote for longer reasoning and future multimodal requests.
- Expose routing and model choice clearly in settings.

### Deliverables
- Android can answer a basic request fully offline using the local model.

### Exit Gate
- `remote-preferred`, `hybrid`, and `local-only` all work on Android.

## Phase 5 — Deterministic Tools Before Automation

### Tasks
- Implement typed tool contracts with JSON-schema input and structured output.
- Build these tools first: reminders, notes, calendar read, calendar write, contacts lookup, app search, app launch, clipboard read/write, share sheet, SMS draft/send, email draft/send, settings deep links.
- Add a planner that maps assistant intent to a single tool or a short deterministic sequence.
- Add confirmation rules: low risk can run directly; high risk requires a confirmation card; critical actions require second confirmation or biometric gate.
- Return an `ExecutionReceipt` for every tool call, including failures.
- Show all pending actions in the UI before execution.

### Deliverables
- The assistant can perform useful mobile tasks without needing accessibility automation.

### Exit Gate
- At least five tools complete reliably from both typed and spoken requests.

## Phase 6 — Memory And Privacy Layer

### Tasks
- Add encrypted local storage for conversations, preferences, permissions, tool receipts, pinned memories, and recent session summaries.
- Use structured memory first: user profile, device preferences, named relationships, favorite actions, and recent context.
- Add retention settings, export, delete single conversation, delete all data, and per-data-source toggles.
- Add `privacyMode` that hard-disables remote inference and clearly marks the session as local-only.
- Add semantic retrieval only after structured memory is stable.
- If semantic retrieval is added, use self-hosted embeddings first and fall back to recency + keyword retrieval when in local-only mode.

### Deliverables
- Memory improves continuity without making the system opaque.
- Privacy controls are visible and reversible.

### Exit Gate
- The assistant remembers useful facts and preferences, and users can fully inspect or erase that memory.

## Phase 7 — Android Assistant Role And Screen Context

### Tasks
- Add support for requesting the Android assistant role through `RoleManager`.
- Implement `VoiceInteractionService` and `VoiceInteractionSessionService` for the private-alpha Android build.
- Keep that service lightweight; do not load heavy models directly inside the always-running assistant service.
- Build an assistant sheet optimized for assistant-role invocation: transcript, current app context, tool suggestions, confirmation cards, and receipts.
- Use assist context and structured screen text first.
- Do not make screenshot-based multimodal analysis a default behavior. If it is later added, make it opt-in and visibly disclose when the screen is being shared.

### Deliverables
- Android users can select Jarvis as an assistant-capable app and invoke the assistant with current-screen context. Android documents the assistant role and `VoiceInteractionService`, and notes that the selected voice interaction service is kept running by the system and should stay lightweight. ([developer.android.com](https://developer.android.com/reference/android/app/role/RoleManager?utm_source=openai))

### Exit Gate
- Assistant-role invocation works reliably without accessibility automation.

## Phase 8 — Android Automation And Activation Expansion

### Tasks
- Pass 1: add direct Android integrations only. Support alarms, timers, app launches, settings panels, notifications, and share flows through official APIs and intents.
- Pass 2: add read-only accessibility context to understand visible UI and propose actions.
- Pass 3: add accessibility execution only for a tiny allowlist of flows, with explicit opt-in, kill switch, execution preview, and per-app allowlist.
- Add notification action, Quick Settings tile, and optional floating trigger after push-to-talk is already stable.
- Add wake word only after the above is stable and only for Android private-alpha.
- Route every activation path into the same shared `AssistantSessionState`.

### Deliverables
- Android supports multiple safe entry points.
- A small set of automation demos work with visible previews and safe failure handling.

### Exit Gate
- Accessibility execution remains behind feature flags and private-alpha builds only. Android’s accessibility docs show that accessibility services can act on behalf of users and perform UI actions, but Google Play policy says autonomous planning/initiation/execution is prohibited and requires much tighter constraints and disclosure for non-accessibility-tool apps. ([developer.android.com](https://developer.android.com/guide/topics/ui/accessibility/service))

## Phase 9 — iOS Adaptation Track

### Tasks
- Reuse the shared UI, session state, memory logic, settings, and tool contracts from Android.
- Implement native iOS speech bridges and secure storage behind the existing contracts.
- Add iOS entry points through `App Intents`, `App Shortcuts`, Siri, Spotlight, and Action Button integration.
- Start iOS in `remote-preferred` mode.
- Limit iOS v1 tools to app-owned and policy-safe capabilities: notes, reminders, calendar, contacts, share flows, and conversation/memory.
- Do not plan Android-style cross-app automation for the first iOS build.
- Add on-device local inference on iOS only after the iOS voice/chat shell is already stable.

### Deliverables
- iOS shares the same product identity and most of the same code, but intentionally exposes fewer device-control features. Apple’s App Intents and App Shortcuts docs describe these system surfaces as the supported path into Siri, Shortcuts, Spotlight, and the Action Button. ([developer.apple.com](https://developer.apple.com/documentation/AppIntents/app-shortcuts?utm_source=openai))

### Exit Gate
- iOS is feature-complete for voice chat, memory, and first-party tools, even though Android remains the more powerful assistant platform.

## Phase 10 — Hardening, Benchmarks, And Release Split

### Tasks
- Create two build flavors: `private-alpha` and `store-safe`.
- `private-alpha` may include assistant-role support, screen context, and restricted automation experiments.
- `store-safe` must remove or disable any feature that depends on questionable accessibility positioning or automation-heavy behavior.
- Add benchmark gates for app cold start, mic-to-transcript latency, first token latency, TTS start latency, local model warmup time, and tool completion time.
- Add crash protection and watchdog logging around every native bridge.
- Add test suites for voice session state, provider routing, tool confirmations, permission denial, local-only mode, and feature-flag gating.
- Add replayable logs for failed sessions so the next agent can debug behavior without guessing.

### Deliverables
- One architecture supports both experimentation and a future safer distribution path.

### Exit Gate
- The product can be demonstrated, debugged, and iterated without re-architecting.

## Agent Task Order
- Do not skip phases.
- Do not start Phase 4 before Phase 3 is complete.
- Do not start Phase 8 before Phase 5 is complete.
- Do not start wake word before Phase 8 direct-entry modes are stable.
- Do not start iOS local inference before Phase 9 remote-preferred voice/chat is stable.
- If a phase slips, preserve the order and reduce scope inside the phase rather than pulling later risky work forward.

## Skills To Give The AI Agent

### Required
- [frontend-design](/Users/vamsi/.agents/skills/frontend-design/SKILL.md)
- Use this first for the assistant shell, voice states, conversation UI, permission flows, and confirmation cards.

### Recommended
- [vercel-react-best-practices](/Users/vamsi/.agents/skills/vercel-react-best-practices/SKILL.md)
- Use this while building shared React Native UI architecture, state flow, rendering boundaries, and performance-sensitive transcript screens.

### Later Audit
- [web-design-guidelines](/Users/vamsi/.agents/skills/web-design-guidelines/SKILL.md)
- Use this only after UI implementation to audit polish, accessibility, and UX consistency. It is not the main design-generation skill.

### Optional Discovery
- [find-skills](/Users/vamsi/.agents/skills/find-skills/SKILL.md)
- Use this only if the implementing agent needs additional installable skills for mobile-native bridging, animation polish, or deployment workflows.

## Assumptions
- The current repo source of truth is [spec.md](/Users/vamsi/Dev/Private-Jarvis/spec.md), but this execution plan intentionally upgrades it from an Android-only architecture to a shared mobile architecture.
- Android is the flagship assistant platform because it has an assistant role plus `VoiceInteractionService`, and the selected voice interaction service is designed as a system-level assistant entry point. ([developer.android.com](https://developer.android.com/reference/android/app/role/RoleManager?utm_source=openai))
- iOS should be implemented as the same product with a narrower system-integration surface centered on App Intents and App Shortcuts, not as a clone of Android automation behavior. ([developer.apple.com](https://developer.apple.com/documentation/AppIntents/app-shortcuts?utm_source=openai))
- Any automation path that depends on AccessibilityService must be treated as policy-sensitive and kept out of the first public-store plan. ([support.google.com](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en-GB))
