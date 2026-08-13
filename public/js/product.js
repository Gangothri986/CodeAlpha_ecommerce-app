async function loadProduct() {
  const container = document.getElementById('product-container');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');

  if (!id) {
    container.innerHTML = '<p>No product specified.</p>';
    return;
  }

  try {
    const { product: p } = await apiRequest(`/products/${id}`);
    document.title = `${p.name} — CodeCart`;

    container.innerHTML = `
      <div class="product-detail">
        <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}"
             onerror="handleImgError(this, '${escapeHtml(p.name).replace(/'/g, "\\'")}')" />
        <div class="product-detail-info">
          <div class="product-category">${escapeHtml(p.category)}</div>
          <h1>${escapeHtml(p.name)}</h1>
          <p>${escapeHtml(p.description)}</p>
          <div class="product-detail-price">${money(p.price)}</div>
          <div class="product-stock">${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</div>

          <div class="qty-row">
            <label for="qty">Qty:</label>
            <input type="number" id="qty" value="1" min="1" max="${p.stock}" ${p.stock === 0 ? 'disabled' : ''} />
          </div>

          <div id="add-error" class="alert error" style="display:none;"></div>

          <button class="btn block" id="add-to-cart-btn" ${p.stock === 0 ? 'disabled' : ''}>
            ${p.stock === 0 ? 'Out of stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    `;

    const addBtn = document.getElementById('add-to-cart-btn');
    addBtn.addEventListener('click', async () => {
      const errorBox = document.getElementById('add-error');
      errorBox.style.display = 'none';

      if (!isLoggedIn()) {
        window.location.href = `/login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
        return;
      }

      const qty = Number(document.getElementById('qty').value) || 1;
      addBtn.disabled = true;
      addBtn.textContent = 'Adding...';

      try {
        await apiRequest('/cart', { method: 'POST', body: { productId: p.id, quantity: qty } });
        showToast('Added to cart!');
        updateCartBadge();
      } catch (e) {
        errorBox.textContent = e.message;
        errorBox.style.display = 'block';
      } finally {
        addBtn.disabled = false;
        addBtn.textContent = 'Add to Cart';
      }
    });
  } catch (e) {
    container.innerHTML = `<p>Product not found.</p>`;
  }
}

loadProduct();
