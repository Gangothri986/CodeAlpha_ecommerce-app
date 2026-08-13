async function loadCheckout() {
  const container = document.getElementById('checkout-container');

  if (!isLoggedIn()) {
    window.location.href = '/login.html?next=/checkout.html';
    return;
  }

  try {
    const { items, total } = await apiRequest('/cart');

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Your cart is empty — nothing to check out.</p>
          <a class="btn" href="/index.html">Continue Shopping</a>
        </div>`;
      return;
    }

    const user = getUser();
    const summaryHtml = items
      .map(
        (i) => `
        <div class="order-item-row">
          <span>${escapeHtml(i.name)} &times; ${i.quantity}</span>
          <span>${money(i.price * i.quantity)}</span>
        </div>`
      )
      .join('');

    container.innerHTML = `
      <div class="product-detail">
        <div>
          <h3 style="margin-top:0;">Order Summary</h3>
          ${summaryHtml}
          <div class="cart-summary-row total" style="margin-top:12px;">
            <span>Total</span>
            <span>${money(total)}</span>
          </div>
        </div>
        <div>
          <h3 style="margin-top:0;">Shipping Details</h3>
          <div id="checkout-error" class="alert error" style="display:none;"></div>
          <form id="checkout-form">
            <div class="field">
              <label for="shippingName">Full name</label>
              <input type="text" id="shippingName" value="${escapeHtml(user?.name || '')}" required />
            </div>
            <div class="field">
              <label for="shippingAddress">Shipping address</label>
              <textarea id="shippingAddress" rows="3" required placeholder="Street, city, state, ZIP"></textarea>
            </div>
            <button type="submit" class="btn block" id="place-order-btn">Place Order</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('checkout-error');
      const btn = document.getElementById('place-order-btn');
      errorBox.style.display = 'none';

      const shippingName = document.getElementById('shippingName').value.trim();
      const shippingAddress = document.getElementById('shippingAddress').value.trim();

      btn.disabled = true;
      btn.textContent = 'Placing order...';

      try {
        const { order } = await apiRequest('/orders', {
          method: 'POST',
          body: { shippingName, shippingAddress },
        });
        showToast('Order placed successfully!');
        setTimeout(() => (window.location.href = `/orders.html?justPlaced=${order.id}`), 500);
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Place Order';
      }
    });
  } catch (e) {
    container.innerHTML = `<p>Could not load checkout.</p>`;
  }
}

loadCheckout();
