import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

app.use((req, res, next) => {
  if (BLOCKED_PATHS.has(req.path)) {
    return res.status(404).send('Not found');
  }
  next();
});

// Serve Three.js locally from node_modules for zero-CDN reliability
app.use(
  '/vendor/three/build',
  express.static(path.join(__dirname, 'node_modules/three/build'), {
    maxAge: '7d',
  }),
);
app.use(
  '/vendor/three/examples/jsm',
  express.static(path.join(__dirname, 'node_modules/three/examples/jsm'), {
    maxAge: '7d',
  }),
);

app.use(express.static(__dirname, { dotfiles: 'ignore' }));

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Tekland server listening on http://${HOST}:${PORT}`);
});
