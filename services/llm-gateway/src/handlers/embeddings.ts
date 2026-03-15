import { Request, Response } from 'express';
import { EmbeddingRequestSchema } from '../types.js';

export async function embeddingsHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = EmbeddingRequestSchema.parse(req.body);
    const { model, input } = body;
    
    const texts = Array.isArray(input) ? input : [input];
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    
    const embeddings = await Promise.all(
      texts.map(async (text) => {
        const response = await fetch(`${ollamaUrl}/api/embeddings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: model || 'nomic-embed-text', prompt: text }),
        });
        
        if (!response.ok) {
          throw new Error('Failed to get embedding');
        }
        
        const data = await response.json();
        return data.embedding;
      })
    );
    
    res.json({
      object: 'list',
      data: embeddings.map((embedding, i) => ({
        object: 'embedding',
        embedding: embedding,
        index: i,
      })),
      model: model || 'nomic-embed-text',
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}
