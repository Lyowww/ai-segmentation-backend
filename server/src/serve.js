/**
 * Production entry point: serves the built React app and the API from one
 * origin. Used by the Docker image (Cloud Run). Local development keeps using
 * `src/index.js` together with the CRA dev server.
 *
 * API keys stay on the server — the browser only ever talks to `/api`.
 */
import path from 'path';
import { fileURLToPath } from 'url';

import express from 'express';
import morgan from 'morgan';

import { config } from './config.js';
import analysisRoutes from './routes/analysis.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = process.env.WEB_BUILD_DIR || path.resolve(HERE, '../../build');

const app = express();

app.disable('x-powered-by');
app.use(morgan('tiny'));
app.use(express.json({ limit: '1mb' }));

app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' });
});

// API first, with a JSON 404 for unknown API paths.
app.use('/api', analysisRoutes);
app.use('/api', notFoundHandler);

// Everything else is the React app.
app.use(express.static(BUILD_DIR));
app.get('*', (_req, res) => {
  res.sendFile(path.join(BUILD_DIR, 'index.html'));
});

app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`[recypic] serving app + API on port ${config.port}`);
});

const shutdown = (signal) => {
  console.log(`[recypic] received ${signal}, shutting down`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
