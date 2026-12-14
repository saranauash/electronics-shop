import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'logs');

export function logRequest(req, res) {
  const start = Date.now();
  res.on('finish', async () => {
    const line = `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`;
    console.log(line);
    try {
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, 'requests.log'), line + '\n');
    } catch (error) {
      console.error('Cannot write log:', error);
    }
  });
}