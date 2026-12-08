import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { useAuth } from './AuthContext';
import { safeStorageRemove } from '../utils/safeStorage';
import { resolveLocalProductImage } from '../components/ProductImage';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);

  // Purge any unauthenticated guest cart/wishlist data from earlier builds
  useEffect(() => {
    safeStorageRemove('fitsy-store-cart');
    safeStorageRemove('fitsy-store-wishlist');
  }, []);

  // Load cart and wishlist strictly from authenticated backend API
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setCartItems([]);
      setWishlistItems([]);
      setIsBagOpen(false);
      return;
    }

    let isMounted = true;
    (async () => {
      setCartLoading(true);
      setWishlistLoading(true);
      try {
        const [cartRes, wishlistRes] = await Promise.all([api.cart.get(), api.wishlist.get()]);
        if (!isMounted) return;
        if (!cartRes.error && Array.isArray(cartRes.data?.items)) {
          setCartItems(
            cartRes.data.items.map((item) => ({
              ...item,
              image: resolveLocalProductImage(item, item.image),
            }))
          );
        }
        if (!wishlistRes.error && Array.isArray(wishlistRes.data?.items)) {
          setWishlistItems(
            wishlistRes.data.items.map((item) => ({
              ...item,
              image: resolveLocalProductImage(item, item.image),
            }))
          );
        }
      } catch {
        if (isMounted) {
          setCartItems([]);
          setWishlistItems([]);
        }
      } finally {
        if (isMounted) {
          setCartLoading(false);
          setWishlistLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id]);

  async function addToCart({ product, size = 'M', quantity = 1, openDrawer = true }) {
    if (!isAuthenticated) {
      return { success: false, requiresAuth: true };
    }

    const productId = product.id || product._id || product.productId;
    const resolvedSize = size || product.sizes?.[0] || 'M';
    const qty = Math.max(1, Math.min(99, Math.round(Number(quantity) || 1)));

    const { data, error } = await api.cart.add(productId, resolvedSize, qty);
    if (error || !Array.isArray(data?.items)) {
      return { success: false, error: error || 'Failed to add item to bag.' };
    }

    setCartItems(
      data.items.map((item) => ({
        ...item,
        image: resolveLocalProductImage(item, item.image),
      }))
    );
    if (openDrawer) setIsBagOpen(true);
    return { success: true };
  }

  async function removeFromCart(arg1, arg2) {
    if (!isAuthenticated) {
      return { success: false, requiresAuth: true };
    }

    const productId = typeof arg1 === 'object' && arg1 !== null ? arg1.productId : arg1;
    const size = typeof arg1 === 'object' && arg1 !== null ? arg1.size : arg2;

    const { data, error } = await api.cart.remove(productId, size);
    if (!error && Array.isArray(data?.items)) {
      setCartItems(
        data.items.map((item) => ({
          ...item,
          image: resolveLocalProductImage(item, item.image),
        }))
      );
      return { success: true };
    }
    return { success: false, error };
  }

  async function updateCartQuantity(arg1, arg2, arg3) {
    if (!isAuthenticated) {
      return { success: false, requiresAuth: true };
    }

    const isObj = typeof arg1 === 'object' && arg1 !== null;
    const productId = isObj ? arg1.productId : arg1;
    const size = isObj ? arg1.size : arg2;
    const quantity = Math.round(Number(isObj ? arg1.quantity : arg3));

    if (quantity <= 0) {
      return removeFromCart(productId, size);
    }

    const { data, error } = await api.cart.update(productId, size, quantity);
    if (!error && Array.isArray(data?.items)) {
      setCartItems(
        data.items.map((item) => ({
          ...item,
          image: resolveLocalProductImage(item, item.image),
        }))
      );
      return { success: true };
    }
    return { success: false, error };
  }

  async function clearCartLocal() {
    if (!isAuthenticated) return;
    const { error } = await api.cart.clear();
    if (!error) {
      setCartItems([]);
    }
  }

  async function toggleWishlist({ product }) {
    if (!isAuthenticated) {
      return { success: false, requiresAuth: true };
    }

    const productId = product.id || product._id || product.productId;
    const { data, error } = await api.wishlist.toggle(productId);
    if (error || !Array.isArray(data?.items)) {
      return { success: false, error: error || 'Unable to update wishlist.' };
    }

    setWishlistItems(
      data.items.map((item) => ({
        ...item,
        image: resolveLocalProductImage(item, item.image),
      }))
    );
    return { success: true, added: Boolean(data.added) };
  }

  function isInWishlist(productId) {
    if (!isAuthenticated) return false;
    return wishlistItems.some(
      (i) => String(i.productId) === String(productId) || String(i.id) === String(productId)
    );
  }

  async function clearWishlist() {
    if (!isAuthenticated || wishlistItems.length === 0) return;
    // Toggle off each item cleanly via backend
    for (const item of wishlistItems) {
      await api.wishlist.toggle(item.productId || item.id);
    }
    setWishlistItems([]);
  }

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0
      ),
    [cartItems]
  );
  const estimatedTax = useMemo(() => +(subtotal * 0.08).toFixed(2), [subtotal]);
  const total = useMemo(() => +(subtotal + estimatedTax).toFixed(2), [subtotal, estimatedTax]);

  const value = useMemo(
    () => ({
      cartItems,
      wishlistItems,
      cartLoading,
      wishlistLoading,
      isBagOpen,
      setIsBagOpen,
      openBag: () => {
        if (isAuthenticated) setIsBagOpen(true);
      },
      closeBag: () => setIsBagOpen(false),
      subtotal,
      estimatedTax,
      total,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart: clearCartLocal,
      clearCartLocal,
      toggleWishlist,
      isInWishlist,
      clearWishlist,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems, wishlistItems, cartLoading, wishlistLoading, isBagOpen, isAuthenticated, subtotal, estimatedTax, total]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
}
