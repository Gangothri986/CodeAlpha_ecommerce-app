async function loadOrders() {
  const container = document.getElementById('orders-container');

  if (!isLoggedIn()) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Please log in to view your orders.</p>
        <a class="btn" href="/login.html?next=/orders.html">Log In</a>
      </div>`;
    return;
  }

  const params = new URLSearchParams(location.search);
  const justPlaced = params.get('justPlaced');

  try {
    const { orders } = await apiRequest('/orders');

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>You haven't placed any orders yet.</p>
          <a class="btn" href="/index.html">Start Shopping</a>
        </div>`;
      return;
    }

    const banner = justPlaced
      ? `<div class="alert success">Order #${escapeHtml(justPlaced)} placed successfully!</div>`
      : '';

    container.innerHTML =
      banner +
      orders
        .map(
          (o) => `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <strong>Order #${o.id}</strong>
              <div style="color:var(--muted); font-size:0.85rem;">${new Date(o.created_at).toLocaleString()}</div>
            </div>
            <span class="order-status">${escapeHtml(o.status)}</span>
          </div>
          ${o.items
            .map(
              (it) => `
            <div class="order-item-row">
              <span>${escapeHtml(it.product_name)} &times; ${it.quantity}</span>
              <span>${money(it.price * it.quantity)}</span>
            </div>`
            )
            .join('')}
          <div class="cart-summary-row total" style="margin-top:10px;">
            <span>Total</span>
            <span>${money(o.total)}</span>
          </div>
          <div style="margin-top:8px; font-size:0.85rem; color:var(--muted);">
            Shipping to: ${escapeHtml(o.shipping_name)}, ${escapeHtml(o.shipping_address)}
          </div>
        </div>`
        )
        .join('');
  } catch (e) {
    container.innerHTML = `<p>Could not load your orders.</p>`;
  }
}

loadOrders();
