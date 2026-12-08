import { Heart, Plus, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product, onTryOn }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart, isInWishlist, toggleWishlist } = useStore();
  const productId = product.id || product._id;
  const wishlisted = isInWishlist(productId);
  const defaultSize = product.sizes?.[0] || 'M';

  const redirectToAuth = (notice) => {
    navigate('/auth', {
      state: { from: location, notice },
    });
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      redirectToAuth('Please sign in to add items to your bag.');
      return;
    }
    const res = await addToCart({ product, size: defaultSize });
    if (res?.requiresAuth) {
      redirectToAuth('Please sign in to add items to your bag.');
    }
  };

  const handleTryOnClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onTryOn) onTryOn(product);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      redirectToAuth('Please sign in to save pieces to your wardrobe.');
      return;
    }
    const res = await toggleWishlist({ product });
    if (res?.requiresAuth) {
      redirectToAuth('Please sign in to save pieces to your wardrobe.');
    }
  };

  return (
    <article className="group flex flex-col bg-[var(--bg-elevated)] border border-[var(--line)] hover:border-[var(--accent)]/50 rounded-xl overflow-hidden transition-all duration-200 ease-atelier hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]">
      <Link
        to={`/product/${productId}`}
        className="relative aspect-[3/4] bg-[var(--bg-subtle)] overflow-hidden block"
      >
        <ProductImage
          product={product}
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 ease-atelier group-hover:scale-[1.03]"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/15 to-transparent opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200" />

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            wishlisted
              ? 'atelier-btn-gradient border-transparent'
              : 'bg-[var(--bg-elevated)]/90 text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)] backdrop-blur-sm'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-200">
          {onTryOn && (
            <button
              type="button"
              onClick={handleTryOnClick}
              className="flex-1 py-2 px-3 rounded-lg bg-[var(--bg-elevated)]/95 text-[var(--ink)] border border-[var(--line-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 backdrop-blur-md cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Try On</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleQuickAdd}
            className="flex-1 py-2 px-3 rounded-lg atelier-btn-gradient text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add ({defaultSize})</span>
          </button>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.rating || '4.8'}</span>
            {product.badge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--accent)] font-medium">{product.badge}</span>
              </>
            )}
          </div>
          <Link
            to={`/product/${productId}`}
            className="block text-[15px] font-semibold text-[var(--ink)] hover:text-[var(--accent)] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          {product.accent && (
            <p className="text-xs text-[var(--ink-muted)] line-clamp-1">{product.accent}</p>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--line)] flex items-baseline justify-between">
          <span className="font-mono text-[15px] font-medium text-[var(--ink)] tabular-nums">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className="text-xs text-[var(--ink-faint)] tabular-nums">
            {product.inventory > 0 ? `${product.inventory} in stock` : 'Made to order'}
          </span>
        </div>
      </div>
    </article>
  );
}
