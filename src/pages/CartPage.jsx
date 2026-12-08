import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronLeft, Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';

export default function CartPage() {
  const navigate = useNavigate();
  const { cartItems, updateCartQuantity, removeFromCart, subtotal, estimatedTax, total, toggleWishlist } = useStore();
  const { isAuthenticated } = useAuth();
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--ink)] text-[var(--bg)] px-4 py-3 rounded-md shadow-[var(--shadow-modal)] text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[var(--status-ok)]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">Bag Review</p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] mt-1">
              Shopping Bag
            </h1>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Continue Browsing</span>
          </Link>
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="bg-[var(--bg-elevated)] p-5 rounded-lg border border-[var(--line)] flex flex-col sm:flex-row gap-5 items-start"
                >
                  <Link
                    to={`/product/${item.productId}`}
                    className="w-24 h-32 rounded-md overflow-hidden bg-[var(--bg-subtle)] border border-[var(--line)] shrink-0"
                  >
                    <ProductImage
                      product={item}
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 w-full flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-base font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">
                          Size {item.size || 'M'} · {item.color || 'Standard'}
                          {item.tryOnFit ? ' · Try-On Verified' : ''}
                        </p>
                      </div>
                      <span className="font-mono text-base font-semibold text-[var(--ink)] tabular-nums shrink-0">
                        ${(Number(item.price) * (Number(item.quantity) || 1)).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--line)]">
                      <div className="inline-flex items-center border border-[var(--line)] rounded-md bg-[var(--bg)]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.size, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-mono text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.size, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            toggleWishlist({ product: item });
                            showToast(`Saved ${item.name} to wardrobe.`);
                          }}
                          className="text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(item.productId, item.size);
                            showToast(`Removed ${item.name}.`);
                          }}
                          className="text-[var(--ink-muted)] hover:text-[var(--status-err)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[var(--bg-elevated)] p-6 rounded-lg border border-[var(--line)] space-y-5">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[var(--ink-muted)]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[var(--ink)] tabular-nums">${Number(subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[var(--ink-muted)]">
                  <span>Courier Shipping</span>
                  <span className="text-[var(--status-ok)] font-medium">Complimentary</span>
                </div>
                <div className="flex justify-between text-[var(--ink-muted)]">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-mono text-[var(--ink)] tabular-nums">${Number(estimatedTax).toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-[var(--line)] flex justify-between items-baseline">
                  <span className="font-semibold text-[var(--ink)]">Total</span>
                  <span className="font-mono text-xl font-semibold text-[var(--ink)] tabular-nums">
                    ${Number(total).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 px-5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        ) : (
          <div className="max-w-md mx-auto my-12 p-10 rounded-lg bg-[var(--bg-elevated)] border border-[var(--line)] text-center space-y-4">
            <ShoppingBag className="w-8 h-8 text-[var(--ink-muted)] mx-auto" />
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              Your Shopping Bag is Empty
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Explore tailored outerwear, tops, and eyewear to add pieces to your bag.
            </p>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold"
            >
              Browse Collection
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
