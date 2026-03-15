/**
 * @private-jarvis/contracts - Shared types and interfaces for Private Jarvis
 */

/**
 * Feature flag matrix for supported capabilities per platform
 */
export interface CapabilityMatrix {
  remoteLLM: boolean;
  localLLM: boolean;
  assistantRole: boolean;
  screenContext: boolean;
  accessibilityRead: boolean;
  accessibilityExec: boolean;
  wakeWord: boolean;
  iosShortcuts: boolean;
}

/**
 * Runtime configuration for the assistant
 */
export interface AssistantRuntimeConfig {
  mode: 'remote-preferred' | 'hybrid' | 'local-only';
  serverUrl: string;
  apiKey: string;
  preferredModel: string;
  timeout: number;
  capabilities: CapabilityMatrix;
}

/**
 * Voice session state machine states
 */
export type VoiceSessionState =
  | 'idle'
  | 'arming'
  | 'listening'
  | 'transcribing'
  | 'thinking'
  | 'speaking'
  | 'confirming'
  | 'executing'
  | 'interrupted'
  | 'failed';

/**
 * How the assistant was activated
 */
export type ActivationSource =
  | 'push-to-talk'
  | 'wake-word'
  | 'assistant-role'
  | 'notification-action'
  | 'quick-settings'
  | 'ios-shortcut'
  | 'siri'
  | 'app-intent';

/**
 * Voice session state containing all session information
 */
export interface AssistantSessionState {
  status: VoiceSessionState;
  activationSource: ActivationSource;
  transcript: string;
  partialTranscript: string;
  conversationHistory: ConversationTurn[];
  pendingActions: ActionPlan[];
  currentToolCall?: ToolCall;
}

/**
 * Tool contract definition
 */
export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  inputSchema: object;
  outputSchema: object;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresConfirmation: boolean;
  category: string;
}

/**
 * Tool invocation
 */
export interface ToolCall {
  id: string;
  toolId: string;
  arguments: object;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: unknown;
  error?: string;
}

/**
 * Risk assessment for action plans
 */
export interface RiskAssessment {
  overall: 'low' | 'medium' | 'high' | 'critical';
  factors: string[];
  requiresBiometric: boolean;
}

/**
 * Planned sequence of tool calls
 */
export interface ActionPlan {
  id: string;
  steps: ToolCall[];
  status: 'pending' | 'approved' | 'rejected' | 'executing' | 'completed' | 'failed';
  riskAssessment: RiskAssessment;
}

/**
 * Result of tool execution
 */
export interface ExecutionReceipt {
  id: string;
  toolId: string;
  status: 'success' | 'failure' | 'cancelled';
  input: object;
  output?: object;
  error?: string;
  timestamp: number;
  duration: number;
}

/**
 * Memory entry types
 */
export type MemoryRecordType = 'fact' | 'preference' | 'relationship' | 'conversation' | 'session-summary';

/**
 * Memory entry
 */
export interface MemoryRecord {
  id: string;
  type: MemoryRecordType;
  content: string;
  embeddings?: number[];
  metadata: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

/**
 * Chat message
 */
export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
}

/**
 * Model descriptor from AI provider
 */
export interface ModelDescriptor {
  id: string;
  name: string;
  provider: string;
  contextLength: number;
  supportsStreaming: boolean;
  supportsTools: boolean;
  isLocal: boolean;
}

/**
 * Response from AI chat
 */
export interface ChatResponse {
  content: string;
  toolCalls?: ToolCall[];
  finishReason: 'stop' | 'length' | 'tool_calls' | 'error';
}

/**
 * Interface for AI providers
 */
export interface AIProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  chat(messages: ConversationTurn[]): Promise<ChatResponse>;
  streamChat(messages: ConversationTurn[], onChunk: (chunk: string) => void): Promise<void>;
  embed(text: string): Promise<number[]>;
  getModels(): Promise<ModelDescriptor[]>;
}

/**
 * Interface for speech-to-text and text-to-speech
 */
export interface SpeechProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  startListening(): Promise<void>;
  stopListening(): Promise<string>;
  onTranscript(callback: (text: string, isFinal: boolean) => void): void;
  speak(text: string): Promise<void>;
  stopSpeaking(): Promise<void>;
  isSpeaking(): Promise<boolean>;
  supportsContinuousListening(): boolean;
  supportsInterruption(): boolean;
}

export interface SpeechConfig {
  language: string;
  enablePunctuation: boolean;
  enablePartialResults: boolean;
}
