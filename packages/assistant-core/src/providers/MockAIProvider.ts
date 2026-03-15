import type { AIProvider, ConversationTurn, ChatResponse, ModelDescriptor } from '@private-jarvis/contracts';

export class MockAIProvider implements AIProvider {
  name = 'MockAIProvider';

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async chat(messages: ConversationTurn[]): Promise<ChatResponse> {
    await new Promise(r => setTimeout(r, 500));
    
    const lastMessage = messages[messages.length - 1];
    const hasToolCall = lastMessage?.content?.toLowerCase().includes('reminder') || 
                        lastMessage?.content?.toLowerCase().includes('time') ||
                        lastMessage?.content?.toLowerCase().includes('note');

    return {
      content: `This is a mock response. The real AI is not connected yet. You said: "${lastMessage?.content || ''}"`,
      finishReason: 'stop'
    };
  }

  async streamChat(
    messages: ConversationTurn[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const words = 'This is a mock streaming response. The real AI is not connected yet.'.split(' ');
    for (const word of words) {
      onChunk(word + ' ');
      await new Promise(r => setTimeout(r, 100));
    }
  }

  async embed(text: string): Promise<number[]> {
    return new Array(384).fill(0).map(() => Math.random());
  }

  async getModels(): Promise<ModelDescriptor[]> {
    return [{
      id: 'mock-model',
      name: 'Mock Model',
      provider: 'mock',
      contextLength: 4096,
      supportsStreaming: true,
      supportsTools: true,
      isLocal: false
    }];
  }
}
