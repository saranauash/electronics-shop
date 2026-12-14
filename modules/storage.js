import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'products.json');

async function save(products) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(products, null, 2));
}

export async function getAll() {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error; // invalid JSON -> 500
    await save([]);
    return [];
  }
}

export async function getById(id) {
  return (await getAll()).find((p) => p.id === id);
}

// Writes go one after another, so parallel POSTs do not overwrite each other
let queue = Promise.resolve();

export function create(data) {
  const result = queue.then(async () => {
    const products = await getAll();
    const product = { id: crypto.randomUUID(), ...data };
    products.push(product);
    await save(products);
    return product;
  });
  queue = result.catch(() => {});
  return result;
}