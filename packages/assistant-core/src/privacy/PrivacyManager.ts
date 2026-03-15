import { SecureStorage, STORAGE_KEYS } from '../storage/SecureStorage';

export interface PrivacySettings {
  privacyMode: boolean;
  cloudSyncEnabled: boolean;
  shareAnalytics: boolean;
  remoteLLMEnabled: boolean;
  localLLMEnabled: boolean;
  dataRetentionDays: number;
}

export interface DataSummary {
  conversations: number;
  memories: number;
  preferences: number;
  toolReceipts: number;
}

export class PrivacyManager {
  private settings: PrivacySettings = {
    privacyMode: false,
    cloudSyncEnabled: false,
    shareAnalytics: false,
    remoteLLMEnabled: true,
    localLLMEnabled: true,
    dataRetentionDays: 30,
  };
  
  async initialize(): Promise<void> {
    const stored = SecureStorage.get<PrivacySettings>(STORAGE_KEYS.SETTINGS);
    if (stored) {
      this.settings = { ...this.settings, ...stored };
    }
  }
  
  getSettings(): PrivacySettings {
    return { ...this.settings };
  }
  
  async updateSettings(updates: Partial<PrivacySettings>): Promise<void> {
    this.settings = { ...this.settings, ...updates };
    SecureStorage.set(STORAGE_KEYS.SETTINGS, this.settings);
  }
  
  async enablePrivacyMode(): Promise<void> {
    await this.updateSettings({ 
      privacyMode: true,
      cloudSyncEnabled: false,
      shareAnalytics: false,
      remoteLLMEnabled: false,
    });
  }
  
  async disablePrivacyMode(): Promise<void> {
    await this.updateSettings({ privacyMode: false });
  }
  
  isPrivacyModeEnabled(): boolean {
    return this.settings.privacyMode;
  }
  
  async getDataSummary(): Promise<DataSummary> {
    const conversations = SecureStorage.get(STORAGE_KEYS.CONVERSATIONS, []);
    const memories = SecureStorage.get(STORAGE_KEYS.MEMORIES, []);
    const preferences = SecureStorage.get(STORAGE_KEYS.PREFERENCES, []);
    const toolReceipts = SecureStorage.get(STORAGE_KEYS.TOOL_RECEIPTS, []);
    
    return {
      conversations: (conversations as any[]).length,
      memories: (memories as any[]).length,
      preferences: (preferences as any[]).length,
      toolReceipts: (toolReceipts as any[]).length,
    };
  }
  
  async exportAllData(): Promise<string> {
    const data = {
      conversations: SecureStorage.get(STORAGE_KEYS.CONVERSATIONS, []),
      memories: SecureStorage.get(STORAGE_KEYS.MEMORIES, []),
      preferences: SecureStorage.get(STORAGE_KEYS.PREFERENCES, []),
      toolReceipts: SecureStorage.get(STORAGE_KEYS.TOOL_RECEIPTS, []),
      settings: this.settings,
      exportedAt: new Date().toISOString(),
    };
    
    return JSON.stringify(data, null, 2);
  }
  
  async deleteAllData(): Promise<void> {
    SecureStorage.clear();
    this.settings = {
      privacyMode: false,
      cloudSyncEnabled: false,
      shareAnalytics: false,
      remoteLLMEnabled: true,
      localLLMEnabled: true,
      dataRetentionDays: 30,
    };
    SecureStorage.set(STORAGE_KEYS.SETTINGS, this.settings);
  }
  
  async deleteConversation(id: string): Promise<void> {
    const conversations = SecureStorage.get<any[]>(STORAGE_KEYS.CONVERSATIONS, []) ?? [];
    const filtered = conversations.filter(c => c.id !== id);
    SecureStorage.set(STORAGE_KEYS.CONVERSATIONS, filtered);
  }
}