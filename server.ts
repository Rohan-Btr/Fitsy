import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, 'backend/.env') });

const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./backend/config/db.js');
const { handleStripeWebhook } = require('./backend/controllers/webhookController.js');

const authRoutes = require('./backend/routes/authRoutes.js');
const productRoutes = require('./backend/routes/productRoutes.js');
const cartRoutes = require('./backend/routes/cartRoutes.js');
const wishlistRoutes = require('./backend/routes/wishlistRoutes.js');
const orderRoutes = require('./backend/routes/orderRoutes.js');
const tryOnRoutes = require('./backend/routes/tryOnRoutes.js');

connectDB();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Respect reverse-proxy HTTPS headers for secure cookie flags inside cloud iframes
app.set('trust proxy', 1);

// Baseline HTTP hardening headers (allow framing inside AI Studio preview)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Stripe webhook MUST be registered before express.json() to preserve raw body
app.post(
  '/api/webhook/stripe',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook
);

// Strict origin validation (never wildcard * on credentialed endpoints)
const configuredAppOrigin = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).origin : null;
  } catch {
    return null;
  }
})();

app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true); // Same-origin or server-to-server requests
      try {
        const originUrl = new URL(origin);
        const isLocalhost =
          originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1';
        const isAiStudioPreview = originUrl.hostname.endsWith('.run.app');
        const matchesConfigured = configuredAppOrigin && originUrl.origin === configuredAppOrigin;
        if (isLocalhost || isAiStudioPreview || matchesConfigured) {
          return callback(null, true);
        }
      } catch {
        // Invalid Origin header
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// CSRF protection for cookie-authenticated state-changing API routes
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (!mutatingMethods.includes(req.method)) return next();

  const hasBearerHeader = Boolean(
    req.headers.authorization && req.headers.authorization.startsWith('Bearer ')
  );
  const usesCookieAuth = Boolean(req.cookies?.token) && !hasBearerHeader;
  if (!usesCookieAuth) return next();

  const customHeader = req.headers['x-requested-with'];
  const originHeader = req.headers.origin;
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '');

  if (customHeader === 'FitsySPA') return next();
  if (originHeader && hostHeader) {
    try {
      const parsedOrigin = new URL(originHeader);
      if (parsedOrigin.host === hostHeader) {
        return next();
      }
    } catch {
      // Malformed Origin header
    }
  }

  return res.status(403).json({ message: 'Cross-site request validation failed.' });
});

// Serve local MediaPipe WASM files for fast, reliable browser landmark & segmentation tracking
app.use(
  '/mediapipe-wasm',
  express.static(path.resolve(__dirname, 'node_modules/@mediapipe/tasks-vision/wasm'))
);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tryon', tryOnRoutes);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'API is running' });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err?.message === 'Origin not allowed by CORS policy') {
    return res.status(403).json({ error: 'Cross-origin access denied' });
  }
  if (
    err?.name === 'MongooseError' ||
    err?.name === 'MongoNetworkError' ||
    err?.message?.includes('buffering timed out')
  ) {
    console.warn('[Database offline]: returning safe response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  return next(err);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fitsy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
