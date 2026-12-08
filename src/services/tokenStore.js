// ─── Token Store ─────────────────────────────────────────────────────────────
// Holds the active session JWT strictly in JavaScript memory (never written to
// localStorage or sessionStorage). Reloads rehydrate cleanly via HttpOnly cookie
// through GET /api/auth/me.
// ─────────────────────────────────────────────────────────────────────────────

let memoryToken = null;

// Clean up any legacy persisted tokens from earlier builds
try {
  localStorage.removeItem('fitsy_token');
  sessionStorage.removeItem('fitsy_token');
} catch {
  // Ignore storage restrictions
}

export function getToken() {
  return memoryToken;
}

export function setToken(token) {
  memoryToken = typeof token === 'string' && token.length > 0 ? token : null;
}

export function clearToken() {
  memoryToken = null;
}
