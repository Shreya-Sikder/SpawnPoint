import express from 'express';
import cors from 'cors';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { pool } from './db.js';
import { attachRealtime } from './realtime.js';
import authRoutes from './routes/auth.js';
import duoRoutes, { expireOldPosts } from './routes/duo.js';
import userRoutes from './routes/users.js';
import chatRoutes from './routes/chats.js';

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'up' });
  } catch {
    res.status(500).json({ ok: false, db: 'down' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/duo', duoRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);

// In production, serve the built React app from client/dist.
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|socket\.io).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Errors: HttpError carries its own status; anything else is a 500.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
});

const server = http.createServer(app);
attachRealtime(server);

setInterval(() => expireOldPosts().catch((e) => console.error('[expire]', e.message)), 60_000);

server.listen(config.port, () => {
  console.log(`SpawnPoint API on http://localhost:${config.port}`);
  console.log(`Google sign-in: ${config.googleClientId ? 'on' : 'off'} · Demo login: ${config.devLogin ? 'on' : 'off'}`);
});
