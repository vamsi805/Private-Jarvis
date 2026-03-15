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

export function setFeatureFlag(key: FeatureFlagKey, value: boolean): void {
  const flags = getFeatureFlags();
  flags[key] = value;
  featureFlagsCache = flags;
}

export function resetFeatureFlags(): void {
  featureFlagsCache = null;
}

export function getPlatform(): Platform {
  return getCurrentPlatform();
}

export function isAndroid(): boolean {
  return getCurrentPlatform() === 'android';
}

export function isIOS(): boolean {
  return getCurrentPlatform() === 'ios';
}

export function getCapabilitiesFromFlags(): CapabilityMatrix {
  const flags = getFeatureFlags();
  return {
    remoteLLM: flags.remoteLLM,
    localLLM: flags.localLLM,
    assistantRole: flags.assistantRole,
    screenContext: flags.screenContext,
    accessibilityRead: flags.accessibilityRead,
    accessibilityExec: flags.accessibilityExec,
    wakeWord: flags.wakeWord,
    iosShortcuts: flags.iosShortcuts,
  };
}
