const db = require('./config/db');

// Images use loremflickr, a keyword-driven photo placeholder service, so each
// product's picture actually matches its name/category instead of a random
// abstract photo. The `lock` param pins a stable image per product so it
// doesn't change on every reseed. If a network image ever fails to load, the
// frontend automatically swaps in a generated monogram tile (see api.js).
const img = (keywords, lock) => `https://loremflickr.com/500/500/${keywords}?lock=${lock}`;

const products = [
  // ---------- Electronics ----------
  {
    name: 'Wireless Headphones',
    description: 'Over-ear Bluetooth headphones with active noise cancellation and 30-hour battery life.',
    price: 79.99,
    image_url: img('headphones', 101),
    category: 'Electronics',
    stock: 25,
  },
  {
    name: 'Smart Watch',
    description: 'Fitness tracking smart watch with heart-rate monitor, GPS, and 7-day battery.',
    price: 129.99,
    image_url: img('smartwatch', 102),
    category: 'Electronics',
    stock: 15,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB backlit mechanical keyboard with hot-swappable switches.',
    price: 59.99,
    image_url: img('mechanical-keyboard', 103),
    category: 'Electronics',
    stock: 40,
  },
  {
    name: 'Bluetooth Speaker',
    description: 'Compact waterproof speaker with 360° sound and 12-hour playtime.',
    price: 49.99,
    image_url: img('bluetooth-speaker', 104),
    category: 'Electronics',
    stock: 32,
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with silent clicks and adjustable DPI.',
    price: 24.99,
    image_url: img('computer-mouse', 105),
    category: 'Electronics',
    stock: 55,
  },
  {
    name: 'Portable Power Bank',
    description: '20,000mAh fast-charging power bank with dual USB-C ports.',
    price: 39.99,
    image_url: img('power-bank,charger', 106),
    category: 'Electronics',
    stock: 45,
  },

  // ---------- Accessories ----------
  {
    name: 'Canvas Backpack',
    description: 'Durable water-resistant canvas backpack with padded laptop compartment.',
    price: 45.0,
    image_url: img('canvas-backpack', 201),
    category: 'Accessories',
    stock: 30,
  },
  {
    name: 'Leather Wallet',
    description: 'Slim bifold wallet in full-grain leather with RFID-blocking lining.',
    price: 34.0,
    image_url: img('leather-wallet', 202),
    category: 'Accessories',
    stock: 40,
  },
  {
    name: 'Polarized Sunglasses',
    description: 'UV400 polarized sunglasses with a lightweight acetate frame.',
    price: 32.0,
    image_url: img('sunglasses', 203),
    category: 'Accessories',
    stock: 28,
  },
  {
    name: 'Stainless Water Bottle',
    description: 'Insulated 32oz stainless steel bottle that keeps drinks cold for 24 hours.',
    price: 22.5,
    image_url: img('steel-water-bottle', 204),
    category: 'Accessories',
    stock: 60,
  },

  // ---------- Footwear ----------
  {
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole.',
    price: 89.0,
    image_url: img('running-shoes', 301),
    category: 'Footwear',
    stock: 20,
  },
  {
    name: 'Canvas Sneakers',
    description: 'Classic low-top canvas sneakers for everyday wear.',
    price: 42.0,
    image_url: img('canvas-sneakers', 302),
    category: 'Footwear',
    stock: 38,
  },
  {
    name: 'Leather Boots',
    description: 'Rugged full-grain leather boots with a durable rubber sole.',
    price: 118.0,
    image_url: img('leather-boots', 303),
    category: 'Footwear',
    stock: 16,
  },

  // ---------- Clothing ----------
  {
    name: 'Cotton T-Shirt',
    description: '100% organic cotton crew-neck t-shirt, available in multiple colors.',
    price: 18.0,
    image_url: img('cotton-tshirt', 401),
    category: 'Clothing',
    stock: 100,
  },
  {
    name: 'Denim Jacket',
    description: 'Classic mid-wash denim jacket with a relaxed fit.',
    price: 64.0,
    image_url: img('denim-jacket', 402),
    category: 'Clothing',
    stock: 22,
  },
  {
    name: 'Wool Beanie',
    description: 'Soft ribbed-knit beanie in merino wool, one size fits all.',
    price: 16.0,
    image_url: img('wool-beanie', 403),
    category: 'Clothing',
    stock: 50,
  },

  // ---------- Kitchen ----------
  {
    name: 'Ceramic Coffee Mug',
    description: 'Hand-glazed ceramic mug, microwave and dishwasher safe, 12oz.',
    price: 14.0,
    image_url: img('ceramic-mug', 501),
    category: 'Kitchen',
    stock: 50,
  },
  {
    name: 'French Press',
    description: 'Borosilicate glass French press with a stainless steel filter, 34oz.',
    price: 27.0,
    image_url: img('french-press,coffee', 502),
    category: 'Kitchen',
    stock: 24,
  },
  {
    name: 'Insulated Lunch Box',
    description: 'Leak-proof insulated lunch box with a built-in cutlery pouch.',
    price: 21.0,
    image_url: img('lunch-box', 503),
    category: 'Kitchen',
    stock: 33,
  },

  // ---------- Home ----------
  {
    name: 'Desk Lamp',
    description: 'Adjustable LED desk lamp with 3 brightness levels and USB charging port.',
    price: 34.99,
    image_url: img('desk-lamp', 601),
    category: 'Home',
    stock: 18,
  },
  {
    name: 'Scented Soy Candle',
    description: 'Hand-poured soy candle in a reusable glass jar, 45-hour burn time.',
    price: 19.0,
    image_url: img('scented-candle', 602),
    category: 'Home',
    stock: 44,
  },
  {
    name: 'Succulent Planter Set',
    description: 'Set of 3 ceramic planters with drainage holes and bamboo trays.',
    price: 25.0,
    image_url: img('succulent-plant', 603),
    category: 'Home',
    stock: 27,
  },

  // ---------- Sports ----------
  {
    name: 'Yoga Mat',
    description: 'Non-slip eco-friendly yoga mat, 6mm thick, with carrying strap.',
    price: 28.0,
    image_url: img('yoga-mat', 701),
    category: 'Sports',
    stock: 35,
  },
  {
    name: 'Resistance Bands Set',
    description: 'Set of 5 latex resistance bands with varying tension levels.',
    price: 17.5,
    image_url: img('resistance-bands', 702),
    category: 'Sports',
    stock: 48,
  },
];

const insert = db.prepare(`
  INSERT INTO products (name, description, price, image_url, category, stock)
  VALUES (@name, @description, @price, @image_url, @category, @stock)
`);

const existingCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;

if (existingCount > 0) {
  console.log(`Products table already has ${existingCount} rows. Skipping seed.`);
  console.log('Delete data.sqlite and re-run "npm run seed" to reseed from scratch.');
} else {
  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });
  insertMany(products);
  console.log(`Seeded ${products.length} products.`);
}
