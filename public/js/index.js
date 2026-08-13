let currentCategory = 'All';

async function loadCategories() {
  const bar = document.getElementById('category-bar');
  try {
    const { categories } = await apiRequest('/products/categories');
    const all = ['All', ...categories];
    bar.innerHTML = all
      .map(
        (c) =>
          `<button data-cat="${escapeHtml(c)}" class="${c === currentCategory ? 'active' : ''}">${escapeHtml(c)}</button>`
      )
      .join('');

    bar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCategory = btn.dataset.cat;
        bar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        loadProducts();
      });
    });
  } catch (e) {
    bar.innerHTML = '';
  }
}

function productCardHtml(p) {
  const lowStock = p.stock > 0 && p.stock <= 10;
  return `
    <a class="product-card" href="/product.html?id=${p.id}">
      <div class="product-card-media">
        <span class="product-card-category">${escapeHtml(p.category)}</span>
        <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy"
             onerror="handleImgError(this, '${escapeHtml(p.name).replace(/'/g, "\\'")}')" />
      </div>
      <div class="product-card-body">
        <h3>${escapeHtml(p.name)}</h3>
        <div class="product-stock ${lowStock ? 'low' : ''}">${p.stock > 0 ? (lowStock ? `Only ${p.stock} left` : `${p.stock} in stock`) : 'Out of stock'}</div>
        <div class="product-price-row">
          <span class="product-price">${money(p.price)}</span>
        </div>
      </div>
    </a>
  `;
}

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  const emptyState = document.getElementById('empty-state');
  const subtitle = document.getElementById('page-subtitle');

  const params = new URLSearchParams(location.search);
  const search = params.get('search') || '';

  const query = new URLSearchParams();
  if (search) query.set('search', search);
  if (currentCategory && currentCategory !== 'All') query.set('category', currentCategory);

  subtitle.textContent = search
    ? `Search results for "${search}"`
    : 'Browse everything we have in stock.';

  try {
    const { products } = await apiRequest(`/products?${query.toString()}`);
    if (products.length === 0) {
      grid.innerHTML = '';
      emptyState.style.display = 'block';
      return;
    }
    emptyState.style.display = 'none';
    grid.innerHTML = products.map(productCardHtml).join('');
  } catch (e) {
    grid.innerHTML = `<p>Could not load products right now.</p>`;
  }
}

loadCategories();
loadProducts();
