import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

export function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}

export const sendError = (res, status, message, headers) => sendJson(res, status, { error: message }, headers);

export async function sendFile(res, name, type) {
  const content = await readFile(path.join(publicDir, name));
  res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
  res.end(content);
}

export function sendNotFoundPage(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><title>Not Found</title><h1>404 Not Found</h1><a href="/">Back to the catalog</a>');
}