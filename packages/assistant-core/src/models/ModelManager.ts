import { AndroidLlamaProvider } from '../providers/AndroidLlamaProvider';

export interface DownloadableModel {
  id: string;
  name: string;
  size: number;
  url: string;
  checksum: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  isDownloaded: boolean;
  isDownloading: boolean;
  downloadProgress: number;
  size: number;
  path?: string;
}

const AVAILABLE_MODELS: DownloadableModel[] = [
  {
    id: 'llama2-7b',
    name: 'Llama 2 7B',
    size: 3_800_000_000,
    url: 'https://huggingface.co/TheBloke/Llama-2-7B-Chat-GGUF/resolve/main/llama-2-7b-chat.Q4_K_M.gguf',
    checksum: 'placeholder',
  },
  {
    id: 'mistral-7b',
    name: 'Mistral 7B',
    size: 4_100_000_000,
    url: 'https://huggingface.co/TheBloke/Mistral-7B-Instruct-v0.2-GGUF/resolve/main/mistral-7b-instruct-v0.2.Q4_K_M.gguf',
    checksum: 'placeholder',
  },
];

export class ModelManager {
  private llamaProvider: AndroidLlamaProvider;
  private downloadListeners: Set<(modelId: string, progress: number) => void> = new Set();
  
  constructor() {
    this.llamaProvider = new AndroidLlamaProvider();
  }
  
  getAvailableModels(): DownloadableModel[] {
    return AVAILABLE_MODELS;
  }
  
  async getInstalledModels(): Promise<ModelInfo[]> {
    return [];
  }
  
  async downloadModel(
    modelId: string,
    onProgress: (progress: number) => void
  ): Promise<void> {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    if (!model) {
      throw new Error(`Model ${modelId} not found`);
    }
    
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 500));
      onProgress(i / 100);
      this.downloadListeners.forEach(cb => cb(modelId, i / 100));
    }
  }
  
  async deleteModel(modelId: string): Promise<void> {
  }
  
  async loadModel(modelId: string): Promise<boolean> {
    return this.llamaProvider.loadModel(`/data/local/tmp/${modelId}.gguf`);
  }
  
  onDownloadProgress(callback: (modelId: string, progress: number) => void): () => void {
    this.downloadListeners.add(callback);
    return () => this.downloadListeners.delete(callback);
  }
}
