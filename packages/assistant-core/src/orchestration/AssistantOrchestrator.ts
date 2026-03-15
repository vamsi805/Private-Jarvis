import type { AIProvider, SpeechProvider, ActivationSource, ConversationTurn, VoiceSessionState, ToolCall } from '@private-jarvis/contracts';
import { SessionManager } from '../session/SessionManager';
import { ToolExecutor } from '../tools/ToolExecutor';
import { MockToolRegistry } from '../tools/MockToolRegistry';
import { MockMemoryStore } from '../memory/MockMemoryStore';

export interface OrchestratorConfig {
  aiProvider: AIProvider;
  speechProvider: SpeechProvider;
  toolTimeout?: number;
  maxRetries?: number;
}

export class AssistantOrchestrator {
  private aiProvider: AIProvider;
  private speechProvider: SpeechProvider;
  private sessionManager: SessionManager;
  private toolExecutor: ToolExecutor;
  private toolRegistry: MockToolRegistry;
  private memoryStore: MockMemoryStore;
  private conversationHistory: ConversationTurn[] = [];
  private isRunning = false;

  constructor(config: OrchestratorConfig) {
    this.aiProvider = config.aiProvider;
    this.speechProvider = config.speechProvider;
    this.sessionManager = new SessionManager();
    this.toolRegistry = new MockToolRegistry();
    this.toolExecutor = new ToolExecutor({
      timeout: config.toolTimeout || 30000,
      maxRetries: config.maxRetries || 3
    });
    this.memoryStore = new MockMemoryStore();

    for (const tool of this.toolRegistry.getAllTools()) {
      this.toolExecutor.registerTool(tool);
    }

    this.setupSpeechCallbacks();
  }

  private setupSpeechCallbacks(): void {
    this.speechProvider.onTranscript((text, isFinal) => {
      if (isFinal) {
        this.handleTranscript(text);
      }
    });
  }

  private async handleTranscript(text: string): Promise<void> {
    this.sessionManager.setTranscribing();
    
    const userTurn: ConversationTurn = {
      id: `turn_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    
    this.conversationHistory.push(userTurn);
    this.sessionManager.setThinking();

    const response = await this.aiProvider.chat(this.conversationHistory);
    
    const assistantTurn: ConversationTurn = {
      id: `turn_${Date.now()}`,
      role: 'assistant',
      content: response.content,
      timestamp: Date.now(),
      toolCalls: response.toolCalls
    };
    
    this.conversationHistory.push(assistantTurn);
    
    if (response.toolCalls && response.toolCalls.length > 0) {
      await this.executeTools(response.toolCalls);
    }

    this.sessionManager.setSpeaking();
    await this.speechProvider.speak(response.content);
    await this.sessionManager.endSession();
  }

  private async executeTools(toolCalls: ToolCall[]): Promise<void> {
    for (const toolCall of toolCalls) {
      this.sessionManager.setExecuting();
      const receipt = await this.toolExecutor.execute(toolCall);
      
      const resultTurn: ConversationTurn = {
        id: `turn_${Date.now()}`,
        role: 'assistant',
        content: `Tool ${toolCall.toolId} result: ${JSON.stringify(receipt.output || receipt.error)}`,
        timestamp: Date.now()
      };
      this.conversationHistory.push(resultTurn);
    }
  }

  async start(source: ActivationSource): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    
    await this.sessionManager.startSession(source);
    await this.speechProvider.startListening();
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    
    await this.speechProvider.stopListening();
    await this.sessionManager.endSession();
    this.isRunning = false;
  }

  async speak(text: string): Promise<void> {
    await this.speechProvider.speak(text);
  }

  async processTextInput(text: string): Promise<string> {
    await this.sessionManager.startSession('push-to-talk');
    await this.handleTranscript(text);
    const lastResponse = this.conversationHistory[this.conversationHistory.length - 1];
    return lastResponse?.content || '';
  }

  getState(): VoiceSessionState {
    return this.sessionManager.getState();
  }

  onStateChange(callback: (state: VoiceSessionState) => void): () => void {
    return this.sessionManager.onStateChange(callback);
  }

  getConversationHistory(): ConversationTurn[] {
    return [...this.conversationHistory];
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }

  getMemoryStore(): MockMemoryStore {
    return this.memoryStore;
  }

  getToolRegistry(): MockToolRegistry {
    return this.toolRegistry;
  }
}
