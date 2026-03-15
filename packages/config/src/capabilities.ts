import { CapabilityMatrix } from '@private-jarvis/contracts';

export type Platform = 'android' | 'ios';

export const ANDROID_DEFAULT_CAPABILITIES: CapabilityMatrix = {
  remoteLLM: true,
  localLLM: true,
  assistantRole: true,
  screenContext: true,
  accessibilityRead: false,
  accessibilityExec: false,
  wakeWord: false,
  iosShortcuts: false,
};

export const IOS_DEFAULT_CAPABILITIES: CapabilityMatrix = {
  remoteLLM: true,
  localLLM: false,
  assistantRole: false,
  screenContext: false,
  accessibilityRead: false,
  accessibilityExec: false,
  wakeWord: false,
  iosShortcuts: true,
};

export function getCapabilitiesForPlatform(platform: Platform): CapabilityMatrix {
  return platform === 'android' ? ANDROID_DEFAULT_CAPABILITIES : IOS_DEFAULT_CAPABILITIES;
}

export function getAndroidDefaults(): CapabilityMatrix {
  return ANDROID_DEFAULT_CAPABILITIES;
}

export function getIOSDefaults(): CapabilityMatrix {
  return IOS_DEFAULT_CAPABILITIES;
}

export function isCapabilityEnabled(
  capabilities: CapabilityMatrix,
  capability: keyof CapabilityMatrix
): boolean {
  return capabilities[capability] === true;
}

export function getCurrentPlatform(): Platform {
  if (typeof process === 'undefined' || !process.env.PLATFORM) {
    return 'android';
  }
  return process.env.PLATFORM === 'ios' ? 'ios' : 'android';
}
