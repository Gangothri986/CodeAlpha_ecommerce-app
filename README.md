# CodeCart — Basic E-Commerce Site

A basic e-commerce site built with **Express.js** (Node.js) on the backend and plain **HTML/CSS/JavaScript** on the frontend, using **SQLite** as the database.

## Features

- 🛍️ Product listings with search and category filtering
- 📄 Product details page
- 🔐 User registration/login (JWT-based auth, hashed passwords)
- 🛒 Shopping cart (add, update quantity, remove — persisted per user in the database)
- 📦 Order processing (checkout with shipping info, stock deduction, order history)
- 🗄️ SQLite database storing users, products, cart items, orders, and order items

## Tech Stack

- **Backend:** Node.js, Express.js, better-sqlite3, bcryptjs, jsonwebtoken
- **Frontend:** Vanilla HTML, CSS, JavaScript (served as static files by Express, talking to a REST API)
- **Database:** SQLite (single file, `data.sqlite`, created automatically)

## Project Structure

```
ecommerce-app/
├── server.js              # Express app entry point
├── seed.js                 # Seeds sample products
├── config/db.js            # SQLite connection + schema
├── middleware/auth.js      # JWT auth middleware
├── routes/
│   ├── authRoutes.js       # /api/auth/*
│   ├── productRoutes.js    # /api/products/*
│   ├── cartRoutes.js       # /api/cart/*
│   └── orderRoutes.js      # /api/orders/*
└── public/                 # Frontend (static)
    ├── index.html           # Product listing
    ├── product.html          # Product detail
    ├── cart.html              # Shopping cart
    ├── checkout.html          # Checkout / order processing
    ├── orders.html             # Order history
    ├── login.html / register.html
    ├── css/style.css
    └── js/*.js
```

## Setup

**Requirements:** Node.js 18+ and npm.

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Copy the env example and adjust the JWT secret:
   ```bash
   cp .env.example .env
   ```

3. Seed the database with sample products:
   ```bash
   npm run seed
   ```

4. Start the server:
   ```bash
   npm start
   ```

5. Open **http://localhost:3000** in your browser.

## How It Works

- **Database:** On first run, `config/db.js` creates `data.sqlite` in the project root with tables for `users`, `products`, `cart_items`, `orders`, and `order_items`. Foreign keys and cascading deletes are enabled.
- **Auth:** Registering/logging in returns a JWT, stored in the browser's `localStorage`. It's sent as an `Authorization: Bearer <token>` header on cart/order requests.
- **Cart:** Cart items are tied to the logged-in user's ID in the database, so the cart persists across sessions/devices. Adding to cart while logged out redirects to the login page and returns you to where you were afterward.
- **Checkout/Order processing:** Placing an order snapshots the cart into an `orders` + `order_items` record, decrements product stock (inside a DB transaction so it's all-or-nothing), and clears the cart.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, get a token |
| GET | `/api/auth/me` | Get current user (auth required) |
| GET | `/api/products` | List products (`?search=&category=`) |
| GET | `/api/products/categories` | List distinct categories |
| GET | `/api/products/:id` | Product details |
| GET | `/api/cart` | View cart (auth required) |
| POST | `/api/cart` | Add item to cart (auth required) |
| PUT | `/api/cart/:productId` | Update item quantity (auth required) |
| DELETE | `/api/cart/:productId` | Remove item (auth required) |
| DELETE | `/api/cart` | Clear cart (auth required) |
| POST | `/api/orders` | Place an order from the cart (auth required) |
| GET | `/api/orders` | List your past orders (auth required) |
| GET | `/api/orders/:id` | Get one order (auth required) |

## Notes / Next Steps

This is a learning/portfolio-style project, so a few things are simplified on purpose:
- No real payment gateway — "Place Order" simulates checkout and processes it directly.
- Product images are placeholder URLs (picsum.photos) — swap in real product photos as needed.
- For production use, you'd want: HTTPS, stronger secret management, rate limiting, input validation library (e.g. Zod/Joi), pagination on product listings, and an admin panel for managing products/orders.
