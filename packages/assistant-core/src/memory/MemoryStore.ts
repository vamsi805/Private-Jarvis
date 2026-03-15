import { SecureStorage, STORAGE_KEYS } from '../storage/SecureStorage';
import { MemoryRecord, ConversationTurn } from '@private-jarvis/contracts';

export interface StructuredMemory {
  userProfile: UserProfile;
  devicePreferences: DevicePreferences;
  namedRelationships: NamedRelationship[];
  favoriteActions: FavoriteAction[];
  recentContext: RecentContext[];
}

export interface UserProfile {
  name?: string;
  preferredLanguage?: string;
  timezone?: string;
}

export interface DevicePreferences {
  aiMode: 'remote-preferred' | 'hybrid' | 'local-only';
  notificationsEnabled: boolean;
  voiceFeedbackEnabled: boolean;
}

export interface NamedRelationship {
  id: string;
  name: string;
  relationship: string;
  notes?: string;
}

export interface FavoriteAction {
  id: string;
  action: string;
  count: number;
  lastUsed: number;
}

export interface RecentContext {
  id: string;
  type: string;
  summary: string;
  timestamp: number;
}

export class MemoryStore {
  private memories: Map<string, MemoryRecord> = new Map();
  
  async initialize(): Promise<void> {
    const stored = SecureStorage.get<MemoryRecord[]>(STORAGE_KEYS.MEMORIES, []) ?? [];
    stored.forEach(m => this.memories.set(m.id, m));
  }
  
  async add(memory: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryRecord> {
    const record: MemoryRecord = {
      ...memory,
      id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    this.memories.set(record.id, record);
    await this.persist();
    
    return record;
  }
  
  async get(id: string): Promise<MemoryRecord | undefined> {
    return this.memories.get(id);
  }
  
  async getByType(type: MemoryRecord['type']): Promise<MemoryRecord[]> {
    return Array.from(this.memories.values()).filter(m => m.type === type);
  }
  
  async search(query: string): Promise<MemoryRecord[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.memories.values()).filter(
      m => m.content.toLowerCase().includes(lowerQuery)
    );
  }
  
  async update(id: string, updates: Partial<MemoryRecord>): Promise<MemoryRecord | undefined> {
    const existing = this.memories.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    this.memories.set(id, updated);
    await this.persist();
    
    return updated;
  }
  
  async delete(id: string): Promise<boolean> {
    const deleted = this.memories.delete(id);
    if (deleted) await this.persist();
    return deleted;
  }
  
  async clear(): Promise<void> {
    this.memories.clear();
    SecureStorage.delete(STORAGE_KEYS.MEMORIES);
  }
  
  async getStructuredMemory(): Promise<StructuredMemory> {
    const facts = await this.getByType('fact');
    const preferences = await this.getByType('preference');
    const relationships = await this.getByType('relationship');
    const sessionSummaries = await this.getByType('session-summary');
    
    return {
      userProfile: {
        name: facts.find(f => f.metadata.key === 'name')?.content,
        preferredLanguage: preferences.find(p => p.metadata.key === 'language')?.content,
        timezone: preferences.find(p => p.metadata.key === 'timezone')?.content,
      },
      devicePreferences: {
        aiMode: 'remote-preferred',
        notificationsEnabled: true,
        voiceFeedbackEnabled: true,
      },
      namedRelationships: relationships.map(r => ({
        id: r.id,
        name: r.content,
        relationship: r.metadata.relationship as string || 'unknown',
      })),
      favoriteActions: [],
      recentContext: sessionSummaries.map(s => ({
        id: s.id,
        type: s.type,
        summary: s.content,
        timestamp: s.createdAt,
      })),
    };
  }
  
  async rememberFact(key: string, value: string): Promise<void> {
    await this.add({
      type: 'fact',
      content: value,
      metadata: { key },
    });
  }
  
  async rememberPreference(key: string, value: string): Promise<void> {
    await this.add({
      type: 'preference',
      content: value,
      metadata: { key },
    });
  }
  
  private async persist(): Promise<void> {
    const arr = Array.from(this.memories.values());
    SecureStorage.set(STORAGE_KEYS.MEMORIES, arr);
  }
}
