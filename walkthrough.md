# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Hardcoded Credentials & Demo Passwords | `backend/controllers/authController.js` | 13 | Pre-seeded demo users with plaintext passwords (`admin123`, `password123`) and a fallback JWT signing key were embedded in code. | High | Fixed | Removed all hardcoded user records and passwords, switched to `scrypt` password hashing with random salts, and added a runtime cryptographic secret fallback plus one-time first-run Admin Setup. |
| Exposed Client Demo Credentials & Token Storage | `src/pages/AuthPage.jsx` | 1 | Sign-in UI included hardcoded admin/member credentials and persisted bearer tokens and user records in `localStorage`. | High | Fixed | Removed demo credential cards, replaced `localStorage` tokens with in-memory `tokenStore.js` plus `HttpOnly` cookie refresh via `/api/auth/me`, and added the first-run Admin Setup UI. |
| Unauthenticated Cart & Wishlist Bypass | `src/context/StoreContext.jsx` | 24 | Unauthenticated visitors could save wishlist items and add garments to a guest shopping bag stored in `localStorage`. | Medium | Fixed | Restricted cart and wishlist operations to authenticated sessions backed by `/api/cart` and `/api/wishlist`, cleared guest storage keys, and guarded `/cart` and `/wishlist` routes with `ProtectedRoute`. |
| Unscoped User Order Lookup (IDOR) | `backend/controllers/orderController.js` | 201 | When a signed-in user had zero orders in MongoDB or offline mode, `getUserOrders` fell back to returning shared `memoryOrders`. | High | Fixed | Scoped `getUserOrders` strictly to orders matching `req.user._id` across both database and in-memory stores. |
| Client-Controlled Order Pricing | `backend/controllers/orderController.js` | 18 | Order totals and item prices were accepted directly from the client request body during checkout and payment intent creation. | High | Fixed | Added `buildAuthoritativeOrderItems` to look up every item via `findProductRecord` and compute item prices, shipping, and `totalPrice` strictly on the server. |
| Weak JWT Verification & Role Check | `backend/middleware/authMiddleware.js` | 23 | JWT verification did not pin `algorithms: ['HS256']`, and missing admin privileges returned HTTP `401` instead of `403`. | Medium | Fixed | Restricted token verification to `HS256`, required `req.user.isAdmin === true`, and returned HTTP `403` for non-admin callers. |
| Permissive CORS & Missing CSRF Guard | `server.ts` | 57 | CORS accepted arbitrary origins (`origin: true`), and cookie-authenticated mutating API requests lacked origin/header checks. | High | Fixed | Replaced `origin: true` with an explicit localhost / `.run.app` / `APP_URL` allowlist and added `X-Requested-With` / matching-`Origin` CSRF validation on state-changing `/api` routes. |
| Hardcoded Stripe Fallback Secret | `backend/controllers/orderController.js` | 10 | Order and webhook handlers fell back to a hardcoded `sk_test_...` Stripe secret literal when environment secrets were unset. | High | Fixed | Removed all fallback Stripe keys so card payments and webhooks only initialize when `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` exist in `process.env`. |
| Unvalidated Image URLs in Try-On & Products | `backend/controllers/tryOnController.js` | 12 | Image URL inputs for try-on and catalog items accepted unvalidated strings without scheme or private-network checks. | Medium | Fixed | Added `isSafeImageInput` and `isValidImageUrl` in `backend/utils/authSecurity.js` to block non-HTTP(S)/unsafe schemes and private/metadata IP hosts. |
| Privilege Escalation Risk on Registration | `backend/controllers/authController.js` | 209 | Self-registration relied on hardcoded admin checks and weak password length rules. | High | Fixed | Enforced `isAdmin: false` on `/api/auth/register`, required an 8-character minimum password, and locked `/api/auth/admin/setup` once an admin or `ADMIN_PASSCODE` secret is configured. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Signing Secrets | `backend/utils/authSecurity.js` | Reads `JWT_SECRET`, `ADMIN_PASSCODE`, and `STRIPE_SECRET_KEY` from `process.env` with runtime random fallback for JWT signing and zero hardcoded secrets. |
| Password Storage | `backend/utils/authSecurity.js` | Hashes passwords with Node `crypto.scryptSync` and unique 16-byte salts, verified using `crypto.timingSafeEqual`. |
| Route Protection & Bag Access | `src/App.jsx` | Wraps `/cart`, `/wishlist`, `/account`, and `/checkout` in `ProtectedRoute` and `/admin` in `AdminRoute`, matching server-side `protect` and `admin` middleware. |
| Security Headers & Cookie Flags | `backend/controllers/authController.js` | Issues `HttpOnly` session cookies (`Secure; SameSite=None; Partitioned` over HTTPS) alongside `X-Content-Type-Options: nosniff` and `Referrer-Policy` headers in `server.ts`. |

---

## PoC Verification

### 1. Unauthenticated Cart & Wishlist Mutation Bypass
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authentication Check |
| Impact | Medium |
| Affected File | `backend/routes/cartRoutes.js:12` & `src/context/StoreContext.jsx:73` |
| Test Scenario | Send `POST /api/cart` with `{ "productId": "prod_001", "size": "M", "quantity": 1 }` and `POST /api/wishlist/toggle` without a session cookie or Bearer token, or click Add to Bag while signed out in the UI. |

#### How It Was Fixed
Guest `localStorage` cart/wishlist fallbacks were removed in `StoreContext.jsx`, unauthenticated UI clicks redirect cleanly to `/auth` with a sign-in prompt, and backend `/api/cart` and `/api/wishlist` routes require `protect` middleware.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/cart` or `POST /api/wishlist/toggle` arrives without credentials | Request enters Express router |
| 2 | `protect` middleware runs at `backend/middleware/authMiddleware.js:18` and checks `Authorization` header and `req.cookies?.token` | Both are missing |
| 3 | Middleware returns HTTP `401` (`Not authorized, sign-in required`); on the client `ProductCard.jsx` and `StoreContext.jsx:74` redirect guests to `/auth` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Neither the API nor the browser UI permits creating or modifying cart or wishlist state without a verified user session.

---

### 2. Order History Cross-User Leak (IDOR) & Price Tampering
#### Summary
| Field | Value |
|---|---|
| Issue Type | Broken Object-Level Authorization & Client Price Trust |
| Impact | High |
| Affected File | `backend/controllers/orderController.js:18` & `backend/controllers/orderController.js:201` |
| Test Scenario | User B requests `GET /api/orders/myorders` expecting only User B's orders, and submits `POST /api/orders` with tampered `{ "items": [{ "productId": "prod_001", "quantity": 1, "price": 0.01 }], "totalPrice": 0.01 }`. |

#### How It Was Fixed
`getUserOrders` strictly filters orders by `req.user._id`, and `buildAuthoritativeOrderItems` ignores client-supplied item prices and totals, computing amounts directly from catalog records on the server.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /api/orders/myorders` enters `getUserOrders` at `backend/controllers/orderController.js:201` | Filters DB and memory orders strictly to `req.user._id`, returning `[]` if User B has none |
| 2 | `POST /api/orders` enters `createOrder` at `backend/controllers/orderController.js:146` | Calls `buildAuthoritativeOrderItems(items)` |
| 3 | `findProductRecord('prod_001')` reads catalog price `$186` at `backend/controllers/orderController.js:35-45` | Client `price: 0.01` is discarded and order saves with `totalPrice: 186` |

#### Conclusion
**Fix Verified** - Users can only view their own order records and cannot manipulate garment unit prices or checkout totals.

---

### 3. Privilege Escalation & First-Run Admin Claim Lockout
#### Summary
| Field | Value |
|---|---|
| Issue Type | Privilege Escalation on Registration / Bootstrap Claim |
| Impact | High |
| Affected File | `backend/controllers/authController.js:86` & `backend/controllers/authController.js:209` |
| Test Scenario | Register via `POST /api/auth/register` with `{ "email": "admin@fitsy.com", "isAdmin": true, "password": "Password123!" }` and invoke `POST /api/products`, or attempt a second `POST /api/auth/admin/setup` after an admin has already been claimed. |

#### How It Was Fixed
`registerUser` ignores any client-supplied role fields and always assigns `isAdmin: false`. Once an admin account is claimed (or `ADMIN_PASSCODE` is configured), `setupInitialAdmin` rejects subsequent claims with HTTP `409`, and `admin` middleware rejects non-admin tokens with HTTP `403`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/auth/register` runs `registerUser` at `backend/controllers/authController.js:234` and `256` | Account is created with `isAdmin: false` |
| 2 | Calling `POST /api/products` runs `protect` then `admin` at `backend/middleware/authMiddleware.js:51-55` | Returns HTTP `403` (`Forbidden: administrator privileges required`) |
| 3 | Calling `POST /api/auth/admin/setup` after bootstrap enters `backend/controllers/authController.js:87-90` | Returns HTTP `409` (`Admin credentials are already configured on this server.`) |

#### Conclusion
**Fix Verified** - Self-registered accounts cannot obtain administrator privileges and one-time admin setup cannot be re-claimed once initialized.

---

### 4. SSRF via Image URL Input & Cross-Origin / CSRF Blocking
#### Summary
| Field | Value |
|---|---|
| Issue Type | Server-Side Request Forgery & Cross-Site Request Forgery |
| Impact | Medium |
| Affected File | `backend/controllers/tryOnController.js:12` & `server.ts:84` |
| Test Scenario | Submit `http://169.254.169.254/latest/meta-data/` to `POST /api/tryon/estimate-body` or send a cookie-authenticated `POST /api/cart` from an untrusted origin `https://evil.example` without `X-Requested-With: FitsySPA`. |

#### How It Was Fixed
`isSafeImageInput` rejects loopback, private IPv4 (`10.x`, `172.16-31.x`, `192.168.x`), and cloud metadata (`169.254.x`) hosts before any service processes the image. `server.ts` enforces strict origin checks and rejects cookie-authenticated mutating `/api` requests missing the `FitsySPA` header or matching host origin.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `http://169.254.169.254/latest/meta-data/` enters `estimateBodyPosition` at `backend/controllers/tryOnController.js:12` | `isSafeImageInput` invokes `isPrivateHost('169.254.169.254')` -> returns `false` -> HTTP `400` |
| 2 | Cross-origin `POST` from `https://evil.example` arrives at CORS middleware (`server.ts:59-74`) | Origin fails allowlist -> HTTP `403` (`Cross-origin access denied`) |
| 3 | Cookie-authenticated `POST` without `X-Requested-With: FitsySPA` hits CSRF guard (`server.ts:84-110`) | Returns HTTP `403` (`Cross-site request validation failed.`) |

#### Conclusion
**Fix Verified** - Private network metadata addresses and unauthorized cross-site mutating requests are blocked before reaching application handlers.
