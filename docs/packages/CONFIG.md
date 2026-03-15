# Config Package - Detailed Documentation

## Overview

The `@private-jarvis/config` package manages feature flags, platform-specific capability defaults, and runtime configuration. It provides a centralized way to control what's available on different platforms and build variants.

## Location
```
packages/config/src/
├── index.ts           # Main exports
├── featureFlags.ts    # Feature flag getters/setters
├── capabilities.ts   # Platform capability defaults
└── config.ts         # Runtime configuration
```

---

## featureFlags.ts - Feature Flag Management

### Purpose
Provides runtime access to feature flags that control which capabilities are enabled.

### Key Functions

#### `getPlatform(): 'android' | 'ios'`
Returns the current platform based on React Native's Platform module.

```typescript
export function getPlatform(): 'android' | 'ios' {
  if (Platform.OS === 'ios') return 'ios';
  return 'android';
}
```

#### `isAndroid(): boolean`
Helper to check if running on Android.

```typescript
export function isAndroid(): boolean {
  return getPlatform() === 'android';
}
```

#### `isIOS(): boolean`
Helper to check if running on iOS.

```typescript
export function isIOS(): boolean {
  return getPlatform() === 'ios';
}
```

#### `getFeatureFlags(): Readonly<typeof FEATURE_FLAGS>`
Returns a copy of all feature flags. The flags are read-only to prevent accidental mutation.

```typescript
export function getFeatureFlags(): Readonly<typeof FEATURE_FLAGS> {
  return { ...FEATURE_FLAGS };
}
```

#### `setFeatureFlag<K extends keyof typeof FEATURE_FLAGS>(flag: K, value: boolean): void`
Updates a single feature flag. Returns early if value hasn't changed.

```typescript
export function setFeatureFlag<K extends keyof typeof FEATURE_FLAGS>(
  flag: K,
  value: boolean
): void {
  if (FEATURE_FLAGS[flag] === value) return;
  FEATURE_FLAGS[flag] = value;
}
```

#### `resetFeatureFlags(): void`
Resets all flags to their platform defaults.

```typescript
export function resetFeatureFlags(): void {
  const defaults = getPlatform() === 'android' 
    ? ANDROID_DEFAULTS 
    : IOS_DEFAULTS;
  
  Object.assign(FEATURE_FLAGS, defaults);
}
```

### FEATURE_FLAGS Object
```typescript
const FEATURE_FLAGS = {
  remoteLLM: true,       // Use cloud AI
  localLLM: true,       // Use local AI
  assistantRole: false,  // Android assistant role
  screenContext: false,  // Read current screen
  accessibilityRead: false,   // Accessibility read
  accessibilityExec: false,  // Accessibility execute
  wakeWord: false,      // Always-listening wake word
  iosShortcuts: false,  // iOS Shortcuts
} as const;
```

---

## capabilities.ts - Platform Defaults

### Purpose
Defines which features are available by default on each platform.

### Key Functions

#### `getAndroidDefaults(): CapabilityMatrix`
Returns the default capability matrix for Android.

```typescript
export function getAndroidDefaults(): CapabilityMatrix {
  return {
    remoteLLM: true,           // Android can use cloud AI
    localLLM: true,            // Android supports llama.cpp
    assistantRole: true,        // Android has assistant role API
    screenContext: true,       // Can read screen content
    accessibilityRead: false,  // Disabled (Phase 8)
    accessibilityExec: false, // Disabled (Phase 8)
    wakeWord: false,          // Disabled (Phase 8)
    iosShortcuts: false,       // iOS-only
  };
}
```

#### `getIOSDefaults(): CapabilityMatrix`
Returns the default capability matrix for iOS.

```typescript
export function getIOSDefaults(): CapabilityMatrix {
  return {
    remoteLLM: true,           // iOS can use cloud AI
    localLLM: false,           // Phase 9 - not yet implemented
    assistantRole: false,      // Android only
    screenContext: false,      // Limited on iOS
    accessibilityRead: false,  // Not supported
    accessibilityExec: false,   // Not supported
    wakeWord: false,          // Phase 9
    iosShortcuts: true,       // iOS has App Shortcuts
  };
}
```

#### `getCapabilitiesForPlatform(platform: 'android' | 'ios'): CapabilityMatrix`
Returns appropriate defaults for the given platform.

```typescript
export function getCapabilitiesForPlatform(
  platform: 'android' | 'ios'
): CapabilityMatrix {
  return platform === 'android' 
    ? getAndroidDefaults() 
    : getIOSDefaults();
}
```

#### `isCapabilityEnabled(capabilities: CapabilityMatrix, flag: keyof CapabilityMatrix): boolean`
Checks if a specific capability is enabled.

```typescript
export function isCapabilityEnabled(
  capabilities: CapabilityMatrix,
  flag: keyof CapabilityMatrix
): boolean {
  return capabilities[flag] === true;
}
```

---

## config.ts - Runtime Configuration

### Purpose
Manages the assistant's runtime configuration including AI provider settings.

### Constants

#### `DEFAULT_RUNTIME_CONFIG`
```typescript
export const DEFAULT_RUNTIME_CONFIG: AssistantRuntimeConfig = {
  mode: 'remote-preferred',     // Use cloud AI first
  serverUrl: 'http://localhost:11434',  // Local Ollama
  apiKey: '',                   // No API key for local
  preferredModel: 'llama2',     // Default model
  timeout: 30000,              // 30 second timeout
  capabilities: getAndroidDefaults(),  // Platform defaults
};
```

### Key Functions

#### `getRuntimeConfig(): AssistantRuntimeConfig`
Returns the current runtime configuration, merging defaults with any stored user preferences.

```typescript
export function getRuntimeConfig(): AssistantRuntimeConfig {
  const stored = SecureStorage.get('runtime_config');
  const defaults = DEFAULT_RUNTIME_CONFIG;
  
  // Apply platform-specific capabilities
  defaults.capabilities = getCapabilitiesForPlatform(getPlatform());
  
  if (!stored) return defaults;
  
  return {
    ...defaults,
    ...stored,
    capabilities: {
      ...defaults.capabilities,
      ...(stored.capabilities || {}),
    },
  };
}
```

#### `updateRuntimeConfig(updates: Partial<AssistantRuntimeConfig>): void`
Updates specific configuration fields.

```typescript
export function updateRuntimeConfig(
  updates: Partial<AssistantRuntimeConfig>
): void {
  const current = getRuntimeConfig();
  const updated = { ...current, ...updates };
  SecureStorage.set('runtime_config', updated);
}
```

#### `validateConfig(config: AssistantRuntimeConfig): boolean`
Validates that a configuration is valid.

```typescript
export function validateConfig(config: AssistantRuntimeConfig): boolean {
  // Check mode is valid
  if (!['remote-preferred', 'hybrid', 'local-only'].includes(config.mode)) {
    return false;
  }
  
  // Check timeout is reasonable
  if (config.timeout < 5000 || config.timeout > 120000) {
    return false;
  }
  
  // local-only mode requires localLLM capability
  if (config.mode === 'local-only' && !config.capabilities.localLLM) {
    return false;
  }
  
  return true;
}
```

---

## Usage Examples

### Checking if a Feature is Available
```typescript
import { isCapabilityEnabled, getCapabilitiesForPlatform } from '@private-jarvis/config';

// Get platform capabilities
const caps = getCapabilitiesForPlatform('android');

// Check specific feature
if (isCapabilityEnabled(caps, 'assistantRole')) {
  // Request Android assistant role
  requestAssistantRole();
}
```

### Updating Runtime Configuration
```typescript
import { updateRuntimeConfig, getRuntimeConfig } from '@private-jarvis/config';

// Switch to local-only mode
updateRuntimeConfig({ mode: 'local-only' });

// Change model
updateRuntimeConfig({ preferredModel: 'mistral-7b' });

// Change server URL
updateRuntimeConfig({ serverUrl: 'https://my-ollama.example.com' });
```

### Checking Feature Flags
```typescript
import { getFeatureFlags, setFeatureFlag } from '@private-jarvis/config';

// Check if remote LLM is enabled
const flags = getFeatureFlags();
if (flags.remoteLLM) {
  // Show cloud AI option in settings
}

// Disable wake word
setFeatureFlag('wakeWord', false);
```

### Platform-Specific Code
```typescript
import { isAndroid, isIOS, getPlatform } from '@private-jarvis/config';

if (isAndroid()) {
  // Android-specific: request assistant role
  RoleManager.requestRole('android.app.role.ASSISTANT');
} else if (isIOS()) {
  // iOS-specific: use Siri
  SiriShortcuts.present();
}

// Or use switch
switch (getPlatform()) {
  case 'android':
    // ...
    break;
  case 'ios':
    // ...
    break;
}
```

---

## Integration Points

### With SessionManager
The config package is used to determine which features are available during a session:
```typescript
import { getCapabilitiesForPlatform, isCapabilityEnabled } from '@private-jarvis/config';

const caps = getCapabilitiesForPlatform(getPlatform());

// Only offer wake word if enabled
if (isCapabilityEnabled(caps, 'wakeWord')) {
  startWakeWordDetection();
}
```

### With ToolRegistry
Tool execution uses config to determine if tools should run:
```typescript
// Check if accessibility execution is allowed
if (isCapabilityEnabled(caps, 'accessibilityExec')) {
  // Allow automation tools
}
```

---

## Notes

- Feature flags are mutable at runtime (changes persist in SecureStorage)
- Capability matrix is typically set once at app start based on platform
- The `local-only` mode is enforced at runtime - if `localLLM` is false, it falls back to `remote-preferred`
- All boolean checks use strict equality (`=== true`) to avoid truthy/falsy issues
