export type { VoiceSessionState, ActivationSource } from '@private-jarvis/contracts';

export interface SessionConfig {
  timeout: number;
  maxRetries: number;
  enableWakeWord: boolean;
}

export interface SessionEvent {
  type: string;
  timestamp: number;
  payload?: unknown;
}
