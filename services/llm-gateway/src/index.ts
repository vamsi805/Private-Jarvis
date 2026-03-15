import express from 'express';
import cors from 'cors';
import { chatHandler } from './handlers/chat.js';
import { modelsHandler } from './handlers/models.js';
import { embeddingsHandler } from './handlers/embeddings.js';
import { healthHandler } from './handlers/health.js';

const app = express();
const PORT = process.env.PORT || 11434;

app.use(cors());
app.use(express.json());

app.post('/v1/chat/completions', chatHandler);
app.get('/v1/models', modelsHandler);
app.post('/v1/embeddings', embeddingsHandler);
app.get('/health', healthHandler);

app.listen(PORT, () => {
  console.log(`🤖 LLM Gateway running on port ${PORT}`);
});
