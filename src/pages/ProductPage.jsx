import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Ruler, ShoppingBag, Sparkles, X } from 'lucide-react';
import GarmentTryOn from '../components/GarmentTryOn';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';

const FABRIC_SPECS = [
  { label: 'Composition', value: 'Heavyweight organic woven & brushed studio finish' },
  { label: 'Silhouette', value: 'Architectural shoulder drop with tailored torso taper' },
  { label: 'Care', value: 'Cold gentle wash inside out or dry clean' },
  { label: 'Virtual Fit', value: 'Calibrated shoulder, chest, and hem landmark profile' },
];

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { products, getProductById } = useProducts();
  const { cartItems, addToCart, updateCartQuantity, isInWishlist, toggleWishlist } = useStore();

  const product = getProductById(id) || products[0];
  const [tryOnProduct, setTryOnProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || 'Charcoal');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState('specs');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'M');
      if (product.colors?.length) setSelectedColor(product.colors[0]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?.id, product?._id]);

  const productId = product?.id || product?._id;
  const currentCartItem = useMemo(
    () => cartItems.find((item) => item.productId === productId && item.size === selectedSize),
    [cartItems, productId, selectedSize]
  );
  const currentQuantity = currentCartItem ? currentCartItem.quantity : 0;
  const wishlisted = isInWishlist(productId);

  const relatedProducts = useMemo(
    () =>
      products
        .filter((item) => item.category === product?.category && (item.id || item._id) !== productId)
        .slice(0, 3),
    [products, product?.category, productId]
  );

  if (!product) return null;

  async function handleAddToCart() {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: location, notice: 'Please sign in to add items to your bag.' } });
      return;
    }
    const res = await addToCart({ product, size: selectedSize, color: selectedColor });
    if (res?.requiresAuth) {
      navigate('/auth', { state: { from: location, notice: 'Please sign in to add items to your bag.' } });
      return;
    }
    if (res?.success) {
      setFeedback(`Added ${product.name} (${selectedSize}) to bag.`);
      setTimeout(() => setFeedback(''), 3000);
    }
  }

  async function handleWishlistToggle() {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: location, notice: 'Please sign in to save items to your wardrobe.' } });
      return;
    }
    const res = await toggleWishlist({ product });
    if (res?.requiresAuth) {
      navigate('/auth', { state: { from: location, notice: 'Please sign in to save items to your wardrobe.' } });
    }
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-[var(--bg-subtle)] border border-[var(--line)]">
              <ProductImage
                product={product}
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-[var(--bg-elevated)] p-6 sm:p-8 rounded-lg border border-[var(--line)]">
            <div className="space-y-2 pb-5 border-b border-[var(--line)]">
              <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <span>{product.category}</span>
                {product.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--accent)] font-medium">{product.badge}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Rated {product.rating || '4.8'}</span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                {product.name}
              </h1>

              <div className="flex items-baseline justify-between pt-1">
                <span className="font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                  ${Number(product.price).toFixed(2)}
                </span>
                <span className="text-xs text-[var(--status-ok)] font-medium">
                  In Stock · Try-On Ready
                </span>
              </div>

              <p className="text-sm text-[var(--ink-muted)] leading-relaxed pt-2">
                {product.description}
              </p>
            </div>

            {/* Color Selector */}
            {product.colors?.length > 0 && (
              <div className="space-y-2.5">
                <span className="block text-xs font-medium text-[var(--ink)]">
                  Finish: <span className="text-[var(--ink-muted)]">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        selectedColor === color
                          ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                          : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--ink)]">Select Size</span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Measurements</span>
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {product.sizes?.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 rounded-md font-mono text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                        : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTryOnProduct(product)}
                className="w-full py-3.5 px-5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Virtual Try-On Studio</span>
              </button>

              {currentQuantity > 0 ? (
                <div className="flex items-center justify-between px-4 py-2.5 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)]">
                  <span className="text-xs font-semibold text-[var(--accent)]">
                    In Bag ({selectedSize})
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(productId, selectedSize, currentQuantity - 1)}
                      className="w-8 h-8 rounded-md bg-[var(--bg-elevated)] border border-[var(--line)] font-mono text-sm cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-semibold tabular-nums">{currentQuantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(productId, selectedSize, currentQuantity + 1)}
                      className="w-8 h-8 rounded-md bg-[var(--bg-elevated)] border border-[var(--line)] font-mono text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-5 rounded-md bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleWishlistToggle}
                className={`w-full py-3 px-4 rounded-md border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                <span>{wishlisted ? 'Saved to Wardrobe' : 'Save to Wardrobe'}</span>
              </button>

              {feedback && (
                <div className="p-3 rounded-md bg-[var(--status-ok-bg)] text-[var(--status-ok)] text-xs font-medium flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--line)] grid grid-cols-3 gap-2 text-center text-[11px] text-[var(--ink-muted)]">
              <span>Express Dispatch</span>
              <span>30-Day Returns</span>
              <span>Verified Sizing</span>
            </div>
          </div>
        </div>

        {/* Specifications & Care Tabs */}
        <div className="mt-16 pt-10 border-t border-[var(--line)]">
          <div className="flex gap-8 border-b border-[var(--line)]">
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'specs'
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Specifications &amp; Care
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shipping')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'shipping'
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Shipping &amp; Returns
            </button>
          </div>

          <div className="py-8 max-w-3xl">
            {activeTab === 'specs' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {FABRIC_SPECS.map((spec) => (
                  <div key={spec.label} className="pb-4 border-b border-[var(--line)]">
                    <p className="text-xs text-[var(--ink-muted)]">{spec.label}</p>
                    <p className="text-sm font-medium text-[var(--ink)] mt-1">{spec.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Standard studio courier arrives within 2 to 4 business days. Complimentary returns and size exchanges within 30 days of delivery.
              </p>
            )}
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 pt-10 border-t border-[var(--line)]">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                Related Pieces
              </h2>
              <Link to="/catalog" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id || rel._id}
                  product={rel}
                  onTryOn={(p) => setTryOnProduct(p)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            className="bg-[var(--bg-elevated)] border border-[var(--line)] rounded-lg p-6 max-w-md w-full shadow-[var(--shadow-modal)] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <h3 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                Garment Measurements
              </h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                aria-label="Close size guide"
                className="w-9 h-9 flex items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <table className="w-full text-xs text-left font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-muted)]">
                  <th className="py-2 font-medium">Size</th>
                  <th className="py-2 font-medium">Chest (in)</th>
                  <th className="py-2 font-medium">Waist (in)</th>
                  <th className="py-2 font-medium">Length (in)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {[
                  ['XS', '34–36', '28–30', '26.5'],
                  ['S', '36–38', '30–32', '27.0'],
                  ['M', '39–41', '33–35', '28.0'],
                  ['L', '42–44', '36–38', '29.0'],
                  ['XL', '45–47', '39–41', '30.0'],
                ].map(([size, chest, waist, len]) => (
                  <tr key={size}>
                    <td className="py-2.5 font-semibold text-[var(--accent)]">{size}</td>
                    <td className="py-2.5">{chest}</td>
                    <td className="py-2.5">{waist}</td>
                    <td className="py-2.5">{len}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              type="button"
              onClick={() => setShowSizeGuide(false)}
              className="w-full py-2.5 rounded-md bg-[var(--ink)] text-[var(--bg)] text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {tryOnProduct && (
        <GarmentTryOn product={tryOnProduct} onClose={() => setTryOnProduct(null)} />
      )}
    </div>
  );
}
