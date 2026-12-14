export function validateProduct(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Body must be a JSON object';
  for (const field of ['name', 'brand', 'category']) {
    if (typeof body[field] !== 'string' || !body[field].trim()) return `Field "${field}" is required and must be a non-empty string`;
  }
  if (!Number.isFinite(body.price) || body.price <= 0) return 'Field "price" must be a number greater than 0';
  if (!Number.isInteger(body.stock) || body.stock < 0) return 'Field "stock" must be a whole number, 0 or more';
  if (typeof body.hasWarranty !== 'boolean') return 'Field "hasWarranty" must be true or false';
  return null;
}