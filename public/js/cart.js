async function loadCart() {
  const container = document.getElementById('cart-container');

  if (!isLoggedIn()) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Please log in to view your cart.</p>
        <a class="btn" href="/login.html?next=/cart.html">Log In</a>
      </div>`;
    return;
  }

  try {
    const { items, total } = await apiRequest('/cart');

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Your cart is empty.</p>
          <a class="btn" href="/index.html">Continue Shopping</a>
        </div>`;
      return;
    }

    const itemsHtml = items
      .map(
        (i) => `
      <div class="cart-item" data-product-id="${i.product_id}">
        <img src="${escapeHtml(i.image_url)}" alt="${escapeHtml(i.name)}"
             onerror="handleImgError(this, '${escapeHtml(i.name).replace(/'/g, "\\'")}')" />
        <div>
          <div class="cart-item-name">${escapeHtml(i.name)}</div>
          <div class="cart-item-price">${money(i.price)} each</div>
        </div>
        <input class="qty-input" type="number" min="1" max="${i.stock}" value="${i.quantity}" />
        <div class="line-total">${money(i.price * i.quantity)}</div>
        <button class="remove-btn">Remove</button>
      </div>`
      )
      .join('');

    container.innerHTML = `
      ${itemsHtml}
      <div class="cart-summary">
        <div class="cart-summary-row total">
          <span>Total</span>
          <span id="cart-total">${money(total)}</span>
        </div>
        <a class="btn block" href="/checkout.html" style="margin-top:14px;">Proceed to Checkout</a>
      </div>
    `;

    container.querySelectorAll('.cart-item').forEach((row) => {
      const productId = row.dataset.productId;
      const qtyInput = row.querySelector('.qty-input');
      const removeBtn = row.querySelector('.remove-btn');

      qtyInput.addEventListener('change', async () => {
        const qty = Number(qtyInput.value) || 1;
        try {
          await apiRequest(`/cart/${productId}`, { method: 'PUT', body: { quantity: qty } });
          loadCart();
          updateCartBadge();
        } catch (e) {
          showToast(e.message);
          loadCart();
        }
      });

      removeBtn.addEventListener('click', async () => {
        await apiRequest(`/cart/${productId}`, { method: 'DELETE' });
        showToast('Item removed.');
        loadCart();
        updateCartBadge();
      });
    });
  } catch (e) {
    container.innerHTML = `<p>Could not load your cart.</p>`;
  }
}

loadCart();
