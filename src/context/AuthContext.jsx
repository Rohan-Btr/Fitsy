import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { clearToken, setToken } from '../services/tokenStore';
import { safeStorageRemove } from '../utils/safeStorage';

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    id: raw._id || raw.id,
    name: raw.name,
    email: raw.email,
    isAdmin: raw.isAdmin === true,
    shippingAddresses: Array.isArray(raw.shippingAddresses) ? raw.shippingAddresses : [],
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminStatus, setAdminStatus] = useState({ adminConfigured: true, envConfigured: false, checked: false });

  // Clean up legacy client-side credential artifacts if present
  useEffect(() => {
    safeStorageRemove('fitsy-auth-user');
    safeStorageRemove('fitsy-auth-users');
  }, []);

  async function refreshAdminStatus() {
    const { data } = await api.auth.adminStatus();
    if (data && typeof data.adminConfigured === 'boolean') {
      setAdminStatus({
        adminConfigured: data.adminConfigured,
        envConfigured: Boolean(data.viaEnv),
        checked: true,
      });
    }
  }

  // Hydrate authenticated session solely from verified server HttpOnly cookie
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, statusRes] = await Promise.all([api.auth.me(), api.auth.adminStatus()]);
        if (!active) return;

        if (!meRes.error && meRes.data?.user) {
          if (meRes.data.token) setToken(meRes.data.token);
          setUser(normalizeUser(meRes.data.user));
        } else {
          clearToken();
          setUser(null);
        }

        if (!statusRes.error && statusRes.data) {
          setAdminStatus({
            adminConfigured: Boolean(statusRes.data.adminConfigured),
            envConfigured: Boolean(statusRes.data.viaEnv),
            checked: true,
          });
        }
      } catch {
        if (active) {
          clearToken();
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    setLoading(true);
    setError(null);

    const { data, error: apiError } = await api.auth.login(credentials);
    if (apiError || !data?.user) {
      setLoading(false);
      setError(apiError || 'Authentication failed.');
      return { success: false, message: apiError || 'Invalid email or password.' };
    }

    if (data.token) setToken(data.token);
    const sessionUser = normalizeUser(data.user);
    setUser(sessionUser);
    setLoading(false);
    return { success: true, user: sessionUser };
  }

  async function register(payload) {
    setLoading(true);
    setError(null);

    const { data, error: apiError } = await api.auth.register(payload);
    if (apiError || !data?.user) {
      setLoading(false);
      setError(apiError || 'Registration failed.');
      return { success: false, message: apiError || 'Unable to create account.' };
    }

    if (data.token) setToken(data.token);
    const sessionUser = normalizeUser(data.user);
    setUser(sessionUser);
    setLoading(false);
    return { success: true, user: sessionUser };
  }

  async function setupInitialAdmin(payload) {
    setLoading(true);
    setError(null);

    const { data, error: apiError } = await api.auth.adminSetup(payload);
    if (apiError || !data?.user) {
      setLoading(false);
      setError(apiError || 'Admin setup failed.');
      return { success: false, message: apiError || 'Unable to configure admin access.' };
    }

    if (data.token) setToken(data.token);
    const sessionUser = normalizeUser(data.user);
    setUser(sessionUser);
    setAdminStatus({ adminConfigured: true, envConfigured: false, checked: true });
    setLoading(false);
    return { success: true, user: sessionUser };
  }

  async function loginAdmin(payload) {
    setLoading(true);
    setError(null);

    const { data, error: apiError } = await api.auth.adminLogin(payload);
    if (apiError || !data?.user) {
      setLoading(false);
      setError(apiError || 'Admin sign-in failed.');
      return { success: false, message: apiError || 'Invalid administrator credentials.' };
    }

    if (data.token) setToken(data.token);
    const sessionUser = normalizeUser(data.user);
    setUser(sessionUser);
    setLoading(false);
    return { success: true, user: sessionUser };
  }

  async function updateAddress(addressData) {
    const { data, error: apiError } = await api.auth.updateAddress(addressData);
    if (apiError || !data?.user) {
      return { success: false, message: apiError || 'Could not update shipping address.' };
    }

    const updatedUser = normalizeUser(data.user);
    setUser(updatedUser);
    return { success: true };
  }

  async function logout() {
    clearToken();
    try {
      await api.auth.logout();
    } catch {
      // Ignore network errors during cookie clear
    }
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      error,
      adminStatus,
      refreshAdminStatus,
      login,
      register,
      setupInitialAdmin,
      loginAdmin,
      logout,
      updateAddress,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loading, error, adminStatus]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
