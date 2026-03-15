import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import type { AIProvider, ChatResponse, ModelDescriptor, ConversationTurn } from '@private-jarvis/contracts';

const { LlamaBridge } = NativeModules;

interface LlamaOptions {
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  repeatPenalty?: number;
}

export class AndroidLlamaProvider implements AIProvider {
  name = 'AndroidLlama';
  private isLoaded = false;
  private eventEmitter?: NativeEventEmitter;
  
  constructor() {
    if (Platform.OS === 'android' && LlamaBridge) {
      this.eventEmitter = new NativeEventEmitter(LlamaBridge);
    }
  }
  
  async isAvailable(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    if (!LlamaBridge) return false;
    
    try {
      return await LlamaBridge.isModelLoaded();
    } catch {
      return false;
    }
  }
  
  async loadModel(modelPath: string): Promise<boolean> {
    if (!LlamaBridge) {
      throw new Error('LlamaBridge not available');
    }
    
    const result = await LlamaBridge.loadModel(modelPath);
    this.isLoaded = result;
    return result;
  }
  
  async unloadModel(): Promise<boolean> {
    if (!LlamaBridge) return false;
    
    const result = await LlamaBridge.unloadModel();
    this.isLoaded = !result;
    return result;
  }
  
  async chat(messages: ConversationTurn[]): Promise<ChatResponse> {
    if (!this.isLoaded) {
      throw new Error('No model loaded');
    }
    
    const lastMessage = messages[messages.length - 1];
    const prompt = this.buildPrompt(messages);
    
    const result = await LlamaBridge.generate(prompt, {
      maxTokens: 512,
      temperature: 0.7,
    });
    
    return {
      content: result,
      finishReason: 'stop',
    };
  }
  
  async streamChat(
    messages: ConversationTurn[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    if (!this.isLoaded) {
      throw new Error('No model loaded');
    }
    
    const prompt = this.buildPrompt(messages);
    
    return new Promise((resolve, reject) => {
      if (!this.eventEmitter) {
        reject(new Error('Event emitter not available'));
        return;
      }
      
      const subscription = this.eventEmitter.addListener('onToken', (event: { error?: string; token?: string }) => {
        if (event.error) {
          reject(new Error(event.error));
          subscription.remove();
          return;
        }
        
        if (event.token) {
          onChunk(event.token);
        }
      });
      
      LlamaBridge.generateStreaming(prompt, {
        maxTokens: 512,
        temperature: 0.7,
      }).then(() => {
        subscription.remove();
        resolve();
      }).catch((err: Error) => {
        subscription.remove();
        reject(err);
      });
    });
  }
  
  async embed(text: string): Promise<number[]> {
    throw new Error('Embeddings not supported on local model');
  }
  
  async getModels(): Promise<ModelDescriptor[]> {
    return [
      {
        id: 'llama2-7b',
        name: 'Llama 2 7B',
        provider: 'ollama',
        contextLength: 4096,
        supportsStreaming: true,
        supportsTools: false,
        isLocal: true,
      },
      {
        id: 'llama2-13b',
        name: 'Llama 2 13B',
        provider: 'ollama',
        contextLength: 4096,
        supportsStreaming: true,
        supportsTools: false,
        isLocal: true,
      },
      {
        id: 'mistral-7b',
        name: 'Mistral 7B',
        provider: 'ollama',
        contextLength: 8192,
        supportsStreaming: true,
        supportsTools: false,
        isLocal: true,
      },
    ];
  }
  
  private buildPrompt(messages: ConversationTurn[]): string {
    const systemPrompt = 'You are Private Jarvis, a helpful AI assistant. Keep responses concise and helpful.';
    
    let prompt = `[INST] <<SYS>>\n${systemPrompt}\n<</SYS>>\n\n`;
    
    for (const msg of messages) {
      if (msg.role === 'user') {
        prompt += `${msg.content} [/INST] `;
      } else if (msg.role === 'assistant') {
        prompt += `${msg.content} </s><s>[INST] `;
      }
    }
    
    return prompt;
  }
}
