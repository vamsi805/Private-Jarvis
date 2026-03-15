# LLM Gateway Service - Detailed Documentation

## Overview

The `llm-gateway` is a self-hosted service that bridges the mobile app to local AI models via Ollama. It provides an OpenAI-compatible API so the mobile app can switch between Ollama, vLLM, or TGI backends without code changes.

## Location
```
services/llm-gateway/
├── src/
│   ├── index.ts          # Express server
│   ├── types.ts          # Zod schemas
│   └── handlers/
│       ├── chat.ts       # /v1/chat/completions
│       ├── models.ts      # /v1/models
│       ├── embeddings.ts  # /v1/embeddings
│       └── health.ts      # /health
├── package.json
└── tsconfig.json
```

---

## API Endpoints

### POST /v1/chat/completions
OpenAI-compatible chat completion endpoint.

**Request**:
```json
{
  "model": "llama2",
  "messages": [
    { "role": "system", "content": "You are a helpful assistant." },
    { "role": "user", "content": "Hello!" }
  ],
  "stream": false,
  "temperature": 0.7,
  "max_tokens": 512
}
```

**Response** (non-streaming):
```json
{
  "id": "chat-1234567890",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "llama2",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Hello! How can I help you?"
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 10,
    "total_tokens": 30
  }
}
```

**Response** (streaming):
```
data: {"id":"chat-...","object":"chat.completion.chunk","created":...,"model":"llama2","choices":[{"index":0,"message":{"role":"assistant","content":"Hello"},"finish_reason":null}]}

data: [DONE]
```

### GET /v1/models
List available Ollama models.

**Response**:
```json
{
  "object": "list",
  "data": [
    {
      "id": "llama2",
      "object": "model",
      "created": 1700000000,
      "owned_by": "ollama"
    }
  ]
}
```

### POST /v1/embeddings
Get text embeddings.

**Request**:
```json
{
  "model": "nomic-embed-text",
  "input": "The text to embed"
}
```

**Response**:
```json
{
  "object": "list",
  "data": [{
    "object": "embedding",
    "embedding": [0.123, -0.456, ...],
    "index": 0
  }],
  "model": "nomic-embed-text"
}
```

### GET /health
Health check endpoint.

**Response**:
```json
{
  "status": "ok",
  "timestamp": 1234567890
}
```

---

## Handler: chat.ts

### Flow: Non-Streaming

```typescript
async function chatHandler(req: Request, res: Response): Promise<void> {
  // 1. Parse and validate request
  const body = ChatCompletionRequestSchema.parse(req.body);
  
  // 2. Transform to Ollama format
  const ollamaMessages = messages.map(msg => ({
    role: msg.role,
    content: msg.content,
  }));
  
  // 3. Forward to Ollama
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({
      model: body.model || 'llama2',
      messages: ollamaMessages,
      stream: false,
    }),
  });
  
  // 4. Transform response to OpenAI format
  const responseBody = {
    id: `chat-${Date.now()}`,
    object: 'chat.completion',
    created: Date.now(),
    model: data.model,
    choices: [{
      index: 0,
      message: {
        role: data.message?.role || 'assistant',
        content: data.message?.content || '',
      },
      finish_reason: data.done ? 'stop' : 'length',
    }],
  };
  
  // 5. Return
  res.json(responseBody);
}
```

### Flow: Streaming

```typescript
// 1. Set SSE headers
res.setHeader('Content-Type', 'text/event-stream');
res.setHeader('Cache-Control', 'no-cache');
res.setHeader('Connection', 'keep-ally');

// 2. Forward to Ollama with stream: true

// 3. Read response stream
const reader = response.body.getReader();
const decoder = new TextDecoder();

// 4. Parse each line
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const lines = decoder.decode(value).split('\n');
  
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6);
      
      if (data === '[DONE]') {
        res.write('data: [DONE]\n\n');
      } else {
        // Parse and forward
        const parsed = JSON.parse(data);
        res.write(`data: ${JSON.stringify(transformToOpenAI(parsed))}\n\n`);
      }
    }
  }
}

res.end();
```

---

## Handler: models.ts

```typescript
async function modelsHandler(req: Request, res: Response): Promise<void> {
  // 1. Fetch models from Ollama
  const response = await fetch(`${OLLAMA_URL}/api/tags`);
  
  // 2. Transform to OpenAI format
  const models = data.models.map(m => ({
    id: m.name,
    object: 'model',
    created: m.modified_at ? new Date(m.modified_at).getTime() / 1000 : Date.now(),
    owned_by: 'ollama',
  }));
  
  // 3. Return
  res.json({ object: 'list', data: models });
}
```

---

## Handler: embeddings.ts

```typescript
async function embeddingsHandler(req: Request, res: Response): Promise<void> {
  // 1. Parse request
  const { model, input } = req.body;
  
  // 2. Normalize input to array
  const texts = Array.isArray(input) ? input : [input];
  
  // 3. Get embedding for each text
  const embeddings = await Promise.all(
    texts.map(async (text) => {
      const response = await fetch(`${OLLAMA_URL}/api/embeddings`, {
        method: 'POST',
        body: JSON.stringify({ 
          model: model || 'nomic-embed-text', 
          prompt: text 
        }),
      });
      return response.json().embedding;
    })
  );
  
  // 4. Return in OpenAI format
  res.json({
    object: 'list',
    data: embeddings.map((embedding, i) => ({
      object: 'embedding',
      embedding,
      index: i,
    })),
  });
}
```

---

## Handler: health.ts

```typescript
function healthHandler(req: Request, res: Response): void {
  res.json({ 
    status: 'ok', 
    timestamp: Date.now() 
  });
}
```

---

## Server Setup (index.ts)

```typescript
const app = express();

// Middleware
app.use(cors());                          // Enable CORS
app.use(express.json());                  // Parse JSON

// Routes
app.post('/v1/chat/completions', chatHandler);
app.get('/v1/models', modelsHandler);
app.post('/v1/embeddings', embeddingsHandler);
app.get('/health', healthHandler);

// Start server
app.listen(PORT, () => {
  console.log(`LLM Gateway running on port ${PORT}`);
});
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 11434 | Server port |
| OLLAMA_URL | http://localhost:11434 | Ollama server URL |

---

## Running the Service

```bash
# Development (with auto-reload)
cd services/llm-gateway
pnpm dev

# Production
pnpm build
pnpm start

# With custom Ollama URL
OLLAMA_URL=http://192.168.1.100:11434 pnpm dev
```

---

## Testing with cURL

```bash
# Health check
curl http://localhost:11434/health

# List models
curl http://localhost:11434/v1/models

# Chat completion
curl -X POST http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama2",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": false
  }'

# Streaming chat
curl -X POST http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama2",
    "messages": [{"role": "user", "content": "Count to 5"}],
    "stream": true
  }'
```

---

## Notes

- The gateway normalizes Ollama responses to OpenAI format
- This allows swapping Ollama for vLLM or TGI later without app changes
- Streaming uses Server-Sent Events (SSE)
- The gateway is stateless - each request is independent
