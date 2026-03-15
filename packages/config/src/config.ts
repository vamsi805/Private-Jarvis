import { AssistantRuntimeConfig, CapabilityMatrix } from '@private-jarvis/contracts';
import { getCapabilitiesForPlatform, getCurrentPlatform } from './capabilities';

export const DEFAULT_RUNTIME_CONFIG: AssistantRuntimeConfig = {
  mode: 'remote-preferred',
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

export function validateConfig(config: AssistantRuntimeConfig): string[] {
  const errors: string[] = [];

  if (!config.serverUrl) {
    errors.push('serverUrl is required');
  }
  if (config.timeout && (config.timeout < 1000 || config.timeout > 300000)) {
    errors.push('timeout must be between 1000 and 300000 ms');
  }
  if (config.mode && !['remote-preferred', 'hybrid', 'local-only'].includes(config.mode)) {
    errors.push('mode must be remote-preferred, hybrid, or local-only');
  }

  return errors;
}

export function getRuntimeConfig(): AssistantRuntimeConfig {
  const envConfig = parseEnvironmentConfig();
  return mergeConfig(DEFAULT_RUNTIME_CONFIG, envConfig);
}
