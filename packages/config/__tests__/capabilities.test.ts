import {
  getCapabilitiesForPlatform,
  isCapabilityEnabled,
  getCapabilitiesForPlatform as getAndroidDefaults,
  getCapabilitiesForPlatform as getIOSDefaults,
} from '../src/capabilities';
import { CapabilityMatrix } from '@private-jarvis/contracts';

describe('Capabilities', () => {
  describe('getAndroidDefaults', () => {
    it('should return android default capabilities', () => {
      const caps = getCapabilitiesForPlatform('android');

      expect(caps.remoteLLM).toBe(true);
      expect(caps.localLLM).toBe(true);
      expect(caps.assistantRole).toBe(true);
      expect(caps.wakeWord).toBe(false);
    });
  });

  describe('getIOSDefaults', () => {
    it('should return iOS default capabilities', () => {
      const caps = getCapabilitiesForPlatform('ios');

      expect(caps.remoteLLM).toBe(true);
      expect(caps.localLLM).toBe(false);
      expect(caps.assistantRole).toBe(false);
      expect(caps.iosShortcuts).toBe(true);
    });
  });

  describe('getCapabilitiesForPlatform', () => {
    it('should return android defaults for android platform', () => {
      const caps = getCapabilitiesForPlatform('android');
      expect(caps.assistantRole).toBe(true);
    });

    it('should return iOS defaults for iOS platform', () => {
      const caps = getCapabilitiesForPlatform('ios');
      expect(caps.assistantRole).toBe(false);
    });
  });

  describe('isCapabilityEnabled', () => {
    it('should check if capability is enabled', () => {
      const caps: CapabilityMatrix = {
        remoteLLM: true,
        localLLM: false,
        assistantRole: true,
        screenContext: false,
        accessibilityRead: false,
        accessibilityExec: false,
        wakeWord: false,
        iosShortcuts: false,
      };

      expect(isCapabilityEnabled(caps, 'remoteLLM')).toBe(true);
      expect(isCapabilityEnabled(caps, 'localLLM')).toBe(false);
    });
  });
});
