# Fitsy

Fitsy is a full-stack fashion shopping application with virtual try-on features. Users can browse products, manage a cart and wishlist, place orders, and use camera-based or AI-assisted try-on tools.

## Features

- Product catalog with search and category filters
- Shopping cart and wishlist
- User accounts and order history
- Admin tools for managing products and orders
- Stripe payment support
- Browser-based augmented reality try-on
- Optional AI virtual try-on service

## Technology

- React and Vite for the user interface
- Express and Node.js for the API
- MongoDB with Mongoose for data storage
- MediaPipe for browser-based pose and vision features
- Stripe for payments
- Optional Modal service for AI try-on processing

## Project layout

```text
fitsy/
├── backend/
│   ├── config/       Database connection
│   ├── controllers/  API request handlers
│   ├── middleware/   Authentication middleware
│   ├── models/       MongoDB models
│   ├── routes/       API routes
│   ├── services/     Try-on service integrations
│   └── utils/        Shared utilities and Python tools
├── public/           Static files
├── src/
│   ├── assets/       Images and other frontend assets
│   ├── components/   Reusable interface components
│   ├── context/      Application state
│   ├── data/         Product data
│   ├── pages/        Application pages
│   ├── services/     Frontend API and try-on services
│   └── utils/        Frontend utilities
├── package.json      Main application scripts and dependencies
├── server.ts         Express server and Vite integration
└── vite.config.ts    Vite configuration
```

## Requirements

- Node.js and npm
- MongoDB, either locally or through a hosted database
- Python only if you use the Python-based segmentation tools

## Run locally

1. Install the main project dependencies:

   ```bash
   npm install
   ```

2. Create `backend/.env` for server-side settings. Use `.env.example` as a reference and provide the values required for your setup, such as `MONGO_URI` and `JWT_SECRET`.

3. Start the application:

   ```bash
   npm run dev
   ```

The development server uses port `3000` by default. Set `PORT` in `backend/.env` to use a different port.

## Optional configuration

Configure these values in `backend/.env` or the root `.env`, as appropriate for your environment:

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign authentication tokens
- `ADMIN_PASSCODE` — passcode used during admin setup
- `STRIPE_SECRET_KEY` — Stripe server-side key
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret
- `VITE_STRIPE_PUBLISHABLE_KEY` — Stripe key used by the frontend
- `VITE_API_URL` — API base path; leave blank to use the same-origin API
- `MODAL_VTON_URL` and related settings — optional AI try-on service
- `EMAIL_USER` and `EMAIL_PASS` — optional email delivery settings

Do not commit real credentials or secret keys.

## API areas

- `/api/auth` — registration, login, and account operations
- `/api/products` — product catalog and administration
- `/api/cart` — shopping cart
- `/api/wishlist` — saved products
- `/api/orders` — orders and payments
- `/api/tryon` — virtual try-on operations
- `/api/webhook/stripe` — Stripe payment notifications
- `/api/health` — server health check

## License

This project is intended for academic and educational use. The backend package declares the ISC license.
