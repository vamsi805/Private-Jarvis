import { Request, Response } from 'express';

export async function modelsHandler(req: Request, res: Response): Promise<void> {
  try {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const response = await fetch(`${ollamaUrl}/api/tags`);
    
    if (!response.ok) {
      res.status(500).json({ error: 'Failed to fetch models from Ollama' });
      return;
    }
    
    const data = await response.json();
    
    const models = (data.models || []).map((m: any) => ({
      id: m.name,
      object: 'model',
      created: m.modified_at ? new Date(m.modified_at).getTime() / 1000 : Date.now(),
      owned_by: 'ollama',
    }));
    
    res.json({
      object: 'list',
      data: models,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
