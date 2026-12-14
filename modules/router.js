import { getAll, getById, create } from './storage.js';
import { validateProduct } from './validator.js';
import { sendJson, sendError, sendFile, sendNotFoundPage } from './responses.js';

const staticFiles = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript'],
};

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= 1e6) chunks.push(chunk);
  }
  return size > 1e6 ? null : Buffer.concat(chunks).toString('utf8');
}

async function createProduct(req, res) {
  const text = await readBody(req);
  if (text === null) return sendError(res, 400, 'Request body is too large');
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return sendError(res, 400, 'Request body is not valid JSON');
  }
  const message = validateProduct(body);
  if (message) return sendError(res, 400, message);
  const { name, brand, category, price, stock, hasWarranty } = body; // client id is ignored
  const product = await create({
    name: name.trim(), brand: brand.trim(), price, stock, category: category.trim().toLowerCase(), hasWarranty,
  });
  sendJson(res, 201, product);
}

async function handle(req, res) {
  const { pathname, searchParams } = new URL('http://localhost' + req.url);

  if (pathname === '/api/products') {
    if (req.method === 'GET') {
      let products = await getAll();
      const category = searchParams.get('category');
      if (category) products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      return sendJson(res, 200, products);
    }
    if (req.method === 'POST') return createProduct(req, res);
    return sendError(res, 405, 'Method Not Allowed', { Allow: 'GET, POST' });
  }

  const match = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (match) {
    if (req.method !== 'GET') return sendError(res, 405, 'Method Not Allowed', { Allow: 'GET' });
    const product = await getById(match[1]);
    return product ? sendJson(res, 200, product) : sendError(res, 404, `Product with id ${match[1]} not found`);
  }

  if (req.method === 'GET' && Object.hasOwn(staticFiles, pathname)) return sendFile(res, ...staticFiles[pathname]);

  if (pathname === '/api' || pathname.startsWith('/api/')) return sendError(res, 404, 'Route not found');
  sendNotFoundPage(res);
}

export async function router(req, res) {
  try {
    await handle(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) sendError(res, 500, 'Internal Server Error');
  }
}