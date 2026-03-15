import type { VoiceSessionState, ActivationSource, ActionPlan } from '@private-jarvis/contracts';

export interface SessionEvent {
  type: string;
  timestamp: number;
  data?: any;
}

type SessionEventInput = Omit<SessionEvent, 'timestamp'>;

export class SessionManager {
  private state: VoiceSessionState = 'idle';
  private listeners: Set<(state: VoiceSessionState, event?: SessionEvent) => void> = new Set();
  private sessionId: string | null = null;
  private events: SessionEvent[] = [];
  private currentTranscript = '';
  private partialTranscript = '';
  private sessionStartTime?: number;
  private activationSource?: ActivationSource;

  getState(): VoiceSessionState {
    return this.state;
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getEvents(): SessionEvent[] {
    return [...this.events];
  }

  getTranscript(): string {
    return this.currentTranscript;
  }

  getPartialTranscript(): string {
    return this.partialTranscript;
  }

  getActivationSource(): ActivationSource | undefined {
    return this.activationSource;
  }

  getSessionDuration(): number {
    if (!this.sessionStartTime) return 0;
    return Date.now() - this.sessionStartTime;
  }

  private transition(newState: VoiceSessionState, event?: SessionEventInput): void {
    const oldState = this.state;
    this.state = newState;

    if (event) {
      this.events.push({ ...event, timestamp: Date.now() });
    }

    console.log(`[SessionManager] ${oldState} → ${newState}`);
    this.listeners.forEach(cb => cb(newState, event ? { ...event, timestamp: Date.now() } : undefined));
  }

  onStateChange(callback: (state: VoiceSessionState, event?: SessionEvent) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  async startSession(source: ActivationSource): Promise<void> {
    this.sessionId = `session_${Date.now()}`;
    this.events = [];
    this.currentTranscript = '';
    this.partialTranscript = '';
    this.activationSource = source;
    this.sessionStartTime = Date.now();

    this.transition('arming', { type: 'session_start', data: { source } });

    await new Promise(r => setTimeout(r, 300));
    this.transition('listening', { type: 'listening_start' });
  }

  setPartialTranscript(text: string): void {
    this.partialTranscript = text;
    this.listeners.forEach(cb => cb(this.state));
  }

  setFinalTranscript(text: string): void {
    this.currentTranscript = text;
    this.partialTranscript = '';
    this.transition('transcribing', { type: 'transcript_final', data: { text } });
  }

  async startThinking(): Promise<void> {
    this.transition('thinking', { type: 'thinking_start' });
  }

  async startSpeaking(): Promise<void> {
    this.transition('speaking', { type: 'speaking_start' });
  }

  async requestConfirmation(action: ActionPlan): Promise<void> {
    this.transition('confirming', { type: 'confirmation_request', data: { action } });
  }

  async startExecuting(): Promise<void> {
    this.transition('executing', { type: 'execution_start' });
  }

  async interrupt(): Promise<void> {
    this.transition('interrupted', { type: 'interrupted' });
  }

  async fail(error: string): Promise<void> {
    this.transition('failed', { type: 'error', data: { error } });
    await new Promise(r => setTimeout(r, 1000));
    await this.endSession();
  }

  async endSession(): Promise<void> {
    this.transition('idle', { type: 'session_end' });
    this.sessionId = null;
    this.sessionStartTime = undefined;
    this.activationSource = undefined;
  }

  async retry(): Promise<void> {
    this.transition('listening', { type: 'retry' });
  }

  canInterrupt(): boolean {
    return ['listening', 'transcribing', 'thinking', 'speaking'].includes(this.state);
  }

  canConfirm(): boolean {
    return this.state === 'confirming';
  }

  canRetry(): boolean {
    return this.state === 'failed' || this.state === 'interrupted';
  }

  setTranscribing(): void {
    this.transition('transcribing');
  }

  setThinking(): void {
    this.transition('thinking');
  }

  setSpeaking(): void {
    this.transition('speaking');
  }

  setConfirming(): void {
    this.transition('confirming');
  }

  setExecuting(): void {
    this.transition('executing');
  }
}
