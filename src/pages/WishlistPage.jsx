import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import GarmentTryOn from '../components/GarmentTryOn';
import ProductImage from '../components/ProductImage';

export default function WishlistPage() {
  const { wishlistItems, toggleWishlist, clearWishlist, addToCart } = useStore();
  const [activeTryOnItem, setActiveTryOnItem] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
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
            <p className="text-xs font-medium text-[var(--accent)]">Saved Wardrobe</p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] mt-1">
              Saved Pieces
            </h1>
            <p className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'piece' : 'pieces'} saved
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      clearWishlist();
                      setConfirmClear(false);
                      showToast('Saved list cleared.');
                    }}
                    className="px-3.5 py-2 rounded-md bg-[var(--status-err)] text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3.5 py-2 rounded-md border border-[var(--line-strong)] text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="px-3.5 py-2 rounded-md border border-[var(--line)] text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--status-err)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              )}
            </div>
          )}
        </div>

        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => {
              const productId = item.productId || item.id || item._id;
              return (
                <article
                  key={productId}
                  className="bg-[var(--bg-elevated)] rounded-lg border border-[var(--line)] overflow-hidden flex flex-col"
                >
                  <Link
                    to={`/product/${productId}`}
                    className="relative aspect-[3/4] bg-[var(--bg-subtle)] overflow-hidden block"
                  >
                    <ProductImage
                      product={item}
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist({ product: item });
                        showToast(`Removed ${item.name}.`);
                      }}
                      aria-label={`Remove ${item.name}`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </Link>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[var(--ink-muted)]">{item.category || 'Apparel'}</p>
                      <div className="flex items-baseline justify-between gap-2 mt-1">
                        <Link
                          to={`/product/${productId}`}
                          className="text-[15px] font-semibold text-[var(--ink)] hover:text-[var(--accent)] truncate"
                        >
                          {item.name}
                        </Link>
                        <span className="font-mono text-sm font-semibold text-[var(--ink)] tabular-nums shrink-0">
                          ${Number(item.price).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--line)]">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart({ product: item });
                          showToast(`Added ${item.name} to bag.`);
                        }}
                        className="py-2.5 px-3 rounded-md border border-[var(--line-strong)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-subtle)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTryOnItem(item)}
                        className="py-2.5 px-3 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Try On</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="max-w-md mx-auto my-12 p-10 rounded-lg bg-[var(--bg-elevated)] border border-[var(--line)] text-center space-y-4">
            <Heart className="w-8 h-8 text-[var(--ink-muted)] mx-auto" />
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              No Saved Pieces Yet
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Save garments and eyewear while browsing to compare silhouettes side by side.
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

      {activeTryOnItem && (
        <GarmentTryOn
          product={activeTryOnItem}
          onClose={() => setActiveTryOnItem(null)}
        />
      )}
    </div>
  );
}
