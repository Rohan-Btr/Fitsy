import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    cartItems,
    isBagOpen,
    closeBag,
    updateCartQuantity,
    removeFromCart,
    subtotal,
  } = useStore();

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeBag();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, closeBag]);

  if (!isBagOpen || !isAuthenticated) return null;

  const itemCount = cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const handleCheckout = () => {
    closeBag();
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px] transition-opacity duration-200"
      onClick={closeBag}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <aside
        className="w-full max-w-md h-full bg-[var(--bg-elevated)] text-[var(--ink)] border-l border-[var(--line)] flex flex-col shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-editorial text-2xl font-semibold tracking-tight">Shopping Bag</h2>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
            </span>
          </div>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[var(--line)]">
          {cartItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-muted)]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="font-medium text-sm text-[var(--ink)]">Your bag is empty</p>
                <p className="text-xs text-[var(--ink-muted)] max-w-xs mx-auto">
                  Select any garment or eyewear piece to preview fit or add directly to your bag.
                </p>
              </div>
              <Link
                to="/catalog"
                onClick={closeBag}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="py-4 flex gap-4 items-start">
                <Link
                  to={`/product/${item.productId}`}
                  onClick={closeBag}
                  className="w-20 h-24 rounded-md overflow-hidden bg-[var(--bg-subtle)] border border-[var(--line)] shrink-0"
                >
                  <ProductImage
                    product={item}
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={closeBag}
                      className="text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)] transition-colors truncate"
                    >
                      {item.name}
                    </Link>
                    <span className="font-mono text-sm font-medium text-[var(--ink)] tabular-nums shrink-0">
                      ${(Number(item.price) * (Number(item.quantity) || 1)).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">
                    Size {item.size || 'M'} · {item.color || 'Standard'}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[var(--line)] rounded-md bg-[var(--bg)]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQuantity(item.productId, item.size, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 font-mono text-xs tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQuantity(item.productId, item.size, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-err)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-6 border-t border-[var(--line)] bg-[var(--bg)] space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-[var(--ink-muted)]">Subtotal</span>
              <span className="font-mono text-lg font-semibold text-[var(--ink)] tabular-nums">
                ${Number(subtotal).toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Shipping and taxes calculated at checkout. Complimentary delivery on orders over $150.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={closeBag}
                className="py-3 px-4 text-center text-xs font-semibold rounded-md border border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                View Full Bag
              </Link>
              <button
                type="button"
                onClick={handleCheckout}
                className="py-3 px-4 text-xs font-semibold rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
