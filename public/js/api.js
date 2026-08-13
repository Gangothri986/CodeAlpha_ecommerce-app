// ---------- Config ----------
const API_BASE = '/api';

// ---------- Auth storage helpers ----------
function getToken() {
  return localStorage.getItem('token');
}
function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}
function setSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
function isLoggedIn() {
  return !!getToken();
}

// ---------- Generic API request wrapper ----------
async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    // no JSON body
  }

  if (!res.ok) {
    if (res.status === 401) {
      // Session invalid/expired - clear it so header state stays consistent
      clearSession();
    }
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

// ---------- Toast ----------
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

// ---------- Image fallback ----------
// If a product photo fails to load, swap in a generated monogram tile instead
// of a broken-image icon. Deterministic per product name, so it's stable.
const TILE_PALETTE = ['#1B4B3A', '#C9852E', '#3F5D54', '#8A5A32', '#2E4034', '#B4763A'];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function fallbackImageDataUri(name) {
  const initials = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  const color = TILE_PALETTE[hashString(name || '') % TILE_PALETTE.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">
      <rect width="500" height="500" fill="${color}"/>
      <circle cx="250" cy="250" r="120" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
      <text x="250" y="270" font-family="Georgia, serif" font-size="140" fill="#ffffff"
            text-anchor="middle" opacity="0.92">${initials}</text>
    </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' '))}`;
}

// Attach to window so inline onerror="" handlers in template strings can call it.
window.handleImgError = function (imgEl, name) {
  imgEl.onerror = null; // prevent loop if the data URI itself somehow fails
  imgEl.src = fallbackImageDataUri(name);
};

// ---------- Shared header ----------
async function renderHeader() {
  const mount = document.getElementById('site-header');
  if (!mount) return;

  const user = getUser();

  mount.innerHTML = `
    <div class="header-inner">
      <a class="logo" href="/index.html">Code<span>Cart</span></a>
      <form class="search-form" id="search-form">
        <input type="search" id="search-input" placeholder="Search products..." />
        <button type="submit">Search</button>
      </form>
      <nav class="nav-links">
        ${
          user
            ? `<span>Hi, ${escapeHtml(user.name.split(' ')[0])}</span>
               <a href="/orders.html">My Orders</a>
               <a href="/cart.html">Cart <span class="cart-badge" id="cart-badge">0</span></a>
               <button id="logout-btn">Logout</button>`
            : `<a href="/login.html">Login</a>
               <a href="/register.html">Register</a>
               <a href="/cart.html">Cart <span class="cart-badge" id="cart-badge">0</span></a>`
        }
      </nav>
    </div>
  `;

  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const params = new URLSearchParams(location.search);
  if (params.get('search')) searchInput.value = params.get('search');

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    window.location.href = `/index.html${q ? `?search=${encodeURIComponent(q)}` : ''}`;
  });

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      showToast('Logged out.');
      setTimeout(() => (window.location.href = '/index.html'), 500);
    });
  }

  updateCartBadge();
}

async function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  if (!isLoggedIn()) {
    badge.textContent = '0';
    return;
  }
  try {
    const data = await apiRequest('/cart');
    const count = data.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
  } catch (e) {
    badge.textContent = '0';
  }
}

document.addEventListener('DOMContentLoaded', renderHeader);
