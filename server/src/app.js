import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import itemRoutes from './routes/itemRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.resolve(__dirname, '../../client');

const app = express();

app.use(express.json());
app.use(express.static(clientDir));
app.use('/api/items', itemRoutes);

app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'JSON 格式錯誤',
      details: ['請求內容不是有效的 JSON 格式。'],
    });
  }
  return next(err);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: '伺服器內部錯誤' });
});

export default app;
