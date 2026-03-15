import {
  getFeatureFlags,
  setFeatureFlag,
  resetFeatureFlags,
  getPlatform,
  isAndroid,
  isIOS,
} from '../src/featureFlags';

describe('FeatureFlags', () => {
  beforeEach(() => {
    resetFeatureFlags();
  });

  describe('getFeatureFlags', () => {
    it('should return default feature flags', () => {
      const flags = getFeatureFlags();

      expect(flags).toHaveProperty('remoteLLM');
      expect(flags).toHaveProperty('localLLM');
      expect(flags).toHaveProperty('assistantRole');
      expect(flags).toHaveProperty('screenContext');
      expect(flags).toHaveProperty('accessibilityRead');
      expect(flags).toHaveProperty('accessibilityExec');
      expect(flags).toHaveProperty('wakeWord');
      expect(flags).toHaveProperty('iosShortcuts');
    });
  });

  describe('setFeatureFlag', () => {
    it('should update a feature flag', () => {
      setFeatureFlag('remoteLLM', false);

      const flags = getFeatureFlags();
      expect(flags.remoteLLM).toBe(false);
    });
  });

  describe('resetFeatureFlags', () => {
    it('should reset all flags to default', () => {
      setFeatureFlag('remoteLLM', false);
      resetFeatureFlags();

      const flags = getFeatureFlags();
      expect(flags.remoteLLM).toBe(true);
    });
  });
});

describe('Platform Detection', () => {
  describe('getPlatform', () => {
    it('should return either android or ios', () => {
      const platform = getPlatform();
      expect(['android', 'ios']).toContain(platform);
    });
  });

  describe('isAndroid', () => {
    it('should return boolean', () => {
      expect(typeof isAndroid()).toBe('boolean');
    });
  });

  describe('isIOS', () => {
    it('should return boolean', () => {
      expect(typeof isIOS()).toBe('boolean');
    });
  });
});
