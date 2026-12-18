import express from 'express';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';
import applications from './routes/applications.js';
import { handleError } from './middleware/errors.js';

const dist = fileURLToPath(new URL('../client/dist/', import.meta.url));

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });
  app.use('/api/applications', applications);
  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
  if (existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get('/', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use(handleError);
  return app;
}
