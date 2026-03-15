import { SecureStorage, STORAGE_KEYS } from '../storage/SecureStorage';
import { ConversationTurn } from '@private-jarvis/contracts';

export interface Conversation {
  id: string;
  turns: ConversationTurn[];
  createdAt: number;
  updatedAt: number;
  summary?: string;
}

export class ConversationStore {
  private conversations: Map<string, Conversation> = new Map();
  
  async initialize(): Promise<void> {
    const stored = SecureStorage.get<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, []) ?? [];
    stored.forEach(c => this.conversations.set(c.id, c));
  }
  
  async createConversation(): Promise<Conversation> {
    const conversation: Conversation = {
      id: `conv_${Date.now()}`,
      turns: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    this.conversations.set(conversation.id, conversation);
    await this.persist();
    
    return conversation;
  }
  
  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }
  
  async addTurn(conversationId: string, turn: Omit<ConversationTurn, 'id' | 'timestamp'>): Promise<void> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) return;
    
    const fullTurn: ConversationTurn = {
      ...turn,
      id: `turn_${Date.now()}`,
      timestamp: Date.now(),
    };
    
    conversation.turns.push(fullTurn);
    conversation.updatedAt = Date.now();
    
    await this.persist();
  }
  
  async getRecentConversations(limit = 10): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, limit);
  }
  
  async deleteConversation(id: string): Promise<boolean> {
    const deleted = this.conversations.delete(id);
    if (deleted) await this.persist();
    return deleted;
  }
  
  async deleteAllConversations(): Promise<void> {
    this.conversations.clear();
    SecureStorage.delete(STORAGE_KEYS.CONVERSATIONS);
  }
  
  private async persist(): Promise<void> {
    const arr = Array.from(this.conversations.values());
    SecureStorage.set(STORAGE_KEYS.CONVERSATIONS, arr);
  }
}
