import { Request, Response } from 'express';
import { ChatCompletionRequestSchema } from '../types.js';

interface OllamaMessage {
  role: string;
  content: string;
}

interface OllamaToolCall {
  function: {
    name: string;
    arguments: string;
  };
}

export async function chatHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = ChatCompletionRequestSchema.parse(req.body);
    const { model, messages, stream, temperature, max_tokens, tools } = body;
    
    const ollamaMessages: OllamaMessage[] = messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));
    
    const requestBody: any = {
      model: model || 'llama2',
      messages: ollamaMessages,
      stream: stream || false,
    };
    
    if (temperature !== undefined) requestBody.options = { temperature };
    if (max_tokens !== undefined) requestBody.options = { ...requestBody.options, num_predict: max_tokens };
    if (tools?.length) requestBody.tools = tools;
    
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const response = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    
    if (!response.ok) {
      const error = await response.text();
      res.status(500).json({ error: `Ollama error: ${error}` });
      return;
    }
    
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      const reader = response.body?.getReader();
      if (!reader) {
        res.status(500).json({ error: 'No response body' });
        return;
      }
      
      let buffer = '';
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.trim() && line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              res.write('data: [DONE]\n\n');
            } else {
              try {
                const parsed = JSON.parse(data);
                const choice = {
                  index: 0,
                  message: {
                    role: parsed.message?.role || 'assistant',
                    content: parsed.message?.content || '',
                  },
                  finish_reason: parsed.done ? 'stop' : 'length',
                };
                res.write(`data: ${JSON.stringify({ id: `chat-${Date.now()}`, object: 'chat.completion.chunk', created: Date.now(), model, choices: [choice] })}\n\n`);
              } catch {}
            }
          }
        }
      }
      
      res.end();
    } else {
      const data = await response.json();
      
      const responseBody = {
        id: `chat-${Date.now()}`,
        object: 'chat.completion',
        created: Date.now(),
        model: data.model || model,
        choices: [{
          index: 0,
          message: {
            role: data.message?.role || 'assistant',
            content: data.message?.content || '',
          },
          finish_reason: data.done ? 'stop' : 'length',
        }],
        usage: {
          prompt_tokens: data.prompt_eval_count || 0,
          completion_tokens: data.eval_count || 0,
          total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
        },
      };
      
      res.json(responseBody);
    }
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(400).json({ error: error.message || 'Invalid request' });
  }
}
