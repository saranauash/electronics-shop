const list = document.querySelector('#list');
const filter = document.querySelector('#filter');
const form = document.querySelector('#form');
const errorBox = document.querySelector('#error');

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

async function loadCategories() {
  const products = await request('/api/products');
  const selected = filter.value;
  const categories = [...new Set(products.map((p) => p.category))].sort();
  filter.replaceChildren(new Option('All', ''), ...categories.map((c) => new Option(c, c)));
  filter.value = selected;
}

async function loadProducts() {
  const query = filter.value ? `?category=${encodeURIComponent(filter.value)}` : '';
  const products = await request('/api/products' + query);
  list.replaceChildren(...products.map((p) => {
    const row = document.createElement('tr');
    if (p.stock === 0) row.className = 'out';
    for (const value of [p.name, p.brand, p.category, p.price.toLocaleString('ru-RU'), p.stock, p.hasWarranty ? 'Yes' : 'No']) {
      row.insertCell().textContent = value;
    }
    return row;
  }));
}

const showError = (error) => { errorBox.textContent = error.message; };

filter.addEventListener('change', () => loadProducts().catch(showError));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.textContent = '';
  const data = Object.fromEntries(new FormData(form));
  for (const key of ['price', 'stock']) data[key] = data[key] === '' ? null : Number(data[key]);
  data.hasWarranty = form.elements.hasWarranty.checked;
  try {
    await request('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    form.reset();
    await loadCategories();
    await loadProducts();
  } catch (error) {
    showError(error);
  }
});

loadCategories().then(loadProducts).catch(showError);