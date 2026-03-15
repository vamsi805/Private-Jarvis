import type { MemoryRecord, MemoryRecordType } from '@private-jarvis/contracts';

export interface MemorySearchOptions {
  type?: MemoryRecordType;
  limit?: number;
  minRelevance?: number;
}

export class MockMemoryStore {
  private records: Map<string, MemoryRecord> = new Map();

  async add(record: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryRecord> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    const fullRecord: MemoryRecord = {
      ...record,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.records.set(id, fullRecord);
    return fullRecord;
  }

  async get(id: string): Promise<MemoryRecord | null> {
    return this.records.get(id) || null;
  }

  async update(id: string, updates: Partial<MemoryRecord>): Promise<MemoryRecord | null> {
    const existing = this.records.get(id);
    if (!existing) return null;
    
    const updated: MemoryRecord = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    };
    this.records.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.records.delete(id);
  }

  async search(query: string, options: MemorySearchOptions = {}): Promise<MemoryRecord[]> {
    const results: MemoryRecord[] = [];
    
    for (const record of this.records.values()) {
      if (options.type && record.type !== options.type) continue;
      if (record.content.toLowerCase().includes(query.toLowerCase())) {
        results.push(record);
      }
    }

    return results.slice(0, options.limit || 10);
  }

  async getRecent(type?: MemoryRecordType, limit = 10): Promise<MemoryRecord[]> {
    const records = Array.from(this.records.values());
    
    let filtered = type ? records.filter(r => r.type === type) : records;
    
    return filtered
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }

  async clear(): Promise<void> {
    this.records.clear();
  }

  async count(): Promise<number> {
    return this.records.size;
  }
}
