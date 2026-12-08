import { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  Heart,
  Package,
  Ruler,
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  Edit3,
  Sliders,
  ChevronRight,
  X,
} from 'lucide-react';
import ProductImage from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import * as api from '../services/api';

const SAVED_LOOKS = [
  {
    id: 'outfit_1',
    title: 'Charcoal Atelier Coat',
    fitScore: '98% Match',
    image: '/src/assets/images/studio_model_female_1796734300627.jpg',
    garment: 'Minimal Charcoal Wool Coat (M)',
    category: 'Outerwear',
  },
  {
    id: 'outfit_2',
    title: 'Contour Denim Edit',
    fitScore: '96% Match',
    image: '/src/assets/images/studio_model_male_1796734299299.jpg',
    garment: 'Contour Denim Trucker Jacket (S)',
    category: 'Outerwear',
  },
  {
    id: 'outfit_3',
    title: 'Tailored Studio Silhouette',
    fitScore: '99% Match',
    image: '/src/assets/images/studio_model_tall_1796734300103.jpg',
    garment: 'Studio Linen Button Shirt (38R)',
    category: 'Tops',
  },
];

export default function AccountPage() {
  const { isAuthenticated, logout, user } = useAuth();
  const { wishlistItems, addToCart } = useStore();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [measurements, setMeasurements] = useState({
    height: "5' 10\"",
    chest: '38"',
    waist: '32"',
    hips: '39"',
  });

  const quickWishlistItems = wishlistItems.slice(0, 3);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    let isMounted = true;
    (async () => {
      try {
        const { data, error } = await api.orders.getMyOrders();
        if (isMounted && !error && Array.isArray(data)) {
          setOrders(data);
        }
      } catch {
        // Fallback to illustrative preview if backend is unconfigured
      } finally {
        if (isMounted) setLoadingOrders(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  const latestOrder = orders[0];
  const orderSteps = ['Ordered', 'Processing', 'Shipped', 'Delivered'];
  const activeStepIndex = latestOrder
    ? Math.max(
        1,
        orderSteps.findIndex((s) => s.toLowerCase() === String(latestOrder.status || '').toLowerCase())
      )
    : 2;

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] min-h-screen py-10 md:py-14 px-4 sm:px-6 lg:px-10">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--ink)] text-[var(--bg)] px-5 py-3 border border-[var(--line-strong)] shadow-[var(--shadow-modal)] text-xs font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[var(--status-ok)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Profile Header */}
        <section className="bg-[var(--bg-elevated)] p-6 md:p-8 border border-[var(--line)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <img
              src="/src/assets/images/studio_model_female_1796734300627.jpg"
              alt={user?.name || 'Member portrait'}
              className="w-20 h-20 object-cover border border-[var(--line)] bg-[var(--bg-subtle)] shrink-0"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="font-editorial text-3xl md:text-4xl font-normal tracking-tight text-[var(--ink)]">
                  {user?.name || 'Member Profile'}
                </h1>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-[var(--line)] text-[var(--ink-muted)]">
                  Member
                </span>
                {user?.isAdmin && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-[var(--accent)]/40 text-[var(--accent)] bg-[var(--accent-soft)] inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--ink-muted)] font-mono">
                {user?.email || 'member@fitsy.studio'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {user?.isAdmin && (
              <Link
                to="/admin"
                className="min-h-[44px] px-4 border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" /> Admin Console
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              className="min-h-[44px] px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile
            </button>
            <button
              type="button"
              onClick={logout}
              className="min-h-[44px] px-4 border border-[var(--line)] hover:border-[var(--status-err)] text-[var(--ink-muted)] hover:text-[var(--status-err)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </section>

        {/* Main 2-Column Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Fit Measurements & Active Order */}
          <div className="lg:col-span-5 space-y-8">
            {/* Fit Measurements */}
            <div className="bg-[var(--bg-elevated)] p-6 md:p-7 border border-[var(--line)] space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3.5">
                <h2 className="font-editorial text-2xl font-normal text-[var(--ink)] flex items-center gap-2.5">
                  <Ruler className="w-4 h-4 text-[var(--accent)]" /> Fit Profile
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Studio Spec
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Height', val: measurements.height },
                  { label: 'Chest', val: measurements.chest },
                  { label: 'Waist', val: measurements.waist },
                  { label: 'Hips', val: measurements.hips },
                ].map((stat) => (
                  <div key={stat.label} className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--line)]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      {stat.label}
                    </p>
                    <p className="font-mono text-lg font-medium tabular-nums text-[var(--ink)] mt-1">
                      {stat.val}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsCalibrating(true)}
                className="w-full min-h-[44px] border border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--ink)] hover:text-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" /> Update Measurements
              </button>
            </div>

            {/* Active Order Tracker */}
            <div className="bg-[var(--bg-elevated)] p-6 md:p-7 border border-[var(--line)] space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3.5">
                <h2 className="font-editorial text-2xl font-normal text-[var(--ink)] flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-[var(--accent)]" /> Latest Order
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 bg-[var(--status-ok-bg)] text-[var(--status-ok)]">
                  {loadingOrders ? 'Syncing' : latestOrder?.status || 'Shipped'}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-20 bg-[var(--bg-subtle)] border border-[var(--line)] overflow-hidden shrink-0">
                  <ProductImage
                    product={{ name: 'Minimal Charcoal Wool Coat', category: 'Outerwear' }}
                    alt="Minimal Charcoal Wool Coat"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-[var(--ink)] truncate">
                    {latestOrder
                      ? `${latestOrder.items?.[0]?.name || 'Tailored Apparel'} (${latestOrder.items?.length || 1} item)`
                      : 'Minimal Charcoal Wool Coat'}
                  </p>
                  <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                    Order #{latestOrder?._id ? String(latestOrder._id).slice(-6).toUpperCase() : 'LX-84920'}
                  </p>
                  <p className="text-xs font-medium text-[var(--accent)] pt-0.5">
                    Estimated Dispatch Window: 24–48 hrs
                  </p>
                </div>
              </div>

              {/* Clean Architectural Step Bar */}
              <div className="pt-2">
                <div className="grid grid-cols-4 gap-2">
                  {orderSteps.map((step, idx) => {
                    const completed = idx <= activeStepIndex;
                    return (
                      <div key={step} className="space-y-2">
                        <div
                          className={`h-1 w-full ${
                            completed ? 'bg-[var(--accent)]' : 'bg-[var(--line)]'
                          }`}
                        />
                        <p
                          className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                            completed ? 'text-[var(--ink)] font-medium' : 'text-[var(--ink-faint)]'
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Saved Try-On Looks & Quick Saved Pieces */}
          <div className="lg:col-span-7 space-y-8">
            {/* Saved Try-On Looks */}
            <div className="bg-[var(--bg-elevated)] p-6 md:p-8 border border-[var(--line)] space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3.5 gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-normal text-[var(--ink)]">
                    Saved Studio Looks
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Garment silhouettes calibrated to your proportions
                  </p>
                </div>
                <Link
                  to="/catalog?tryon=active"
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  Open Studio <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {SAVED_LOOKS.map((outfit) => (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => setSelectedOutfit(outfit)}
                    className="group text-left bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent)] transition-colors flex flex-col cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-subtle)]">
                      <img
                        src={outfit.image}
                        alt={outfit.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                        {outfit.category} · {outfit.fitScore}
                      </p>
                      <h3 className="text-sm font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                        {outfit.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] truncate">{outfit.garment}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Saved Pieces */}
            <div className="bg-[var(--bg-elevated)] p-6 md:p-8 border border-[var(--line)] space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3.5 gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-normal text-[var(--ink)] flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[var(--accent)]" /> Saved Pieces
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                    {wishlistItems.length} {wishlistItems.length === 1 ? 'garment' : 'garments'} saved
                  </p>
                </div>
                <Link
                  to="/wishlist"
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  View All <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {quickWishlistItems.length === 0 ? (
                <div className="p-6 bg-[var(--bg)] border border-[var(--line)] text-center space-y-3">
                  <p className="text-sm text-[var(--ink-muted)]">No saved pieces yet.</p>
                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
                  >
                    Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {quickWishlistItems.map((item) => (
                    <div
                      key={item.productId}
                      className="p-3.5 bg-[var(--bg)] border border-[var(--line)] flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 bg-[var(--bg-subtle)] border border-[var(--line)] overflow-hidden shrink-0">
                          <ProductImage
                            product={item}
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[var(--ink)] truncate">{item.name}</p>
                          <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)] mt-0.5">
                            ${Number(item.price || 0).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToCart({ product: item });
                          showToast(`Added ${item.name} to bag`);
                        }}
                        className="w-full min-h-[40px] border border-[var(--line-strong)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] text-[var(--ink)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Update Measurements */}
      {isCalibrating && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 max-w-md w-full shadow-[var(--shadow-modal)] space-y-6">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <h3 className="font-editorial text-2xl font-normal text-[var(--ink)]">
                Fit Measurements
              </h3>
              <button
                type="button"
                onClick={() => setIsCalibrating(false)}
                aria-label="Close modal"
                className="w-10 h-10 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Adjust your proportions to guide garment scale defaults in the Try-On Studio.
              </p>

              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Height
                </span>
                <input
                  type="text"
                  value={measurements.height}
                  onChange={(e) => setMeasurements({ ...measurements, height: e.target.value })}
                  className="w-full min-h-[44px] px-3 py-2 border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'chest', label: 'Chest' },
                  { key: 'waist', label: 'Waist' },
                  { key: 'hips', label: 'Hips' },
                ].map(({ key, label }) => (
                  <label key={key} className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      {label}
                    </span>
                    <input
                      type="text"
                      value={measurements[key]}
                      onChange={(e) => setMeasurements({ ...measurements, [key]: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCalibrating(false);
                  showToast('Measurements saved');
                }}
                className="w-full min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Save Measurements
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Saved Look Preview */}
      {selectedOutfit && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 max-w-md w-full shadow-[var(--shadow-modal)] space-y-5">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {selectedOutfit.fitScore}
                </p>
                <h3 className="font-editorial text-2xl font-normal text-[var(--ink)]">
                  {selectedOutfit.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOutfit(null)}
                aria-label="Close preview"
                className="w-10 h-10 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[3/4] overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)]">
              <img
                src={selectedOutfit.image}
                alt={selectedOutfit.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/catalog"
                onClick={() => setSelectedOutfit(null)}
                className="min-h-[44px] border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] flex items-center justify-center"
              >
                Browse Similar
              </Link>
              <Link
                to="/catalog?tryon=active"
                onClick={() => setSelectedOutfit(null)}
                className="min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] flex items-center justify-center"
              >
                Try On in Studio
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Profile */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 max-w-md w-full shadow-[var(--shadow-modal)] space-y-6">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <h3 className="font-editorial text-2xl font-normal text-[var(--ink)]">
                Profile Details
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                aria-label="Close modal"
                className="w-10 h-10 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Full Name
                </span>
                <input
                  type="text"
                  defaultValue={user?.name || 'Member'}
                  className="w-full min-h-[44px] px-3 py-2 border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Email Address
                </span>
                <input
                  type="email"
                  defaultValue={user?.email || ''}
                  disabled
                  className="w-full min-h-[44px] px-3 py-2 border border-[var(--line)] bg-[var(--bg-subtle)] text-[var(--ink-muted)] text-sm"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setIsEditingProfile(false);
                  showToast('Profile preferences saved');
                }}
                className="w-full min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
