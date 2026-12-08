import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import * as api from '../services/api';
import ProductImage from '../components/ProductImage';
import {
  Package,
  TrendingUp,
  Sparkles,
  Users,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  ShoppingBag,
  BarChart3,
  Search,
  X,
  Save,
  RefreshCw,
  Loader2,
  AlertCircle,
  Upload,
  ExternalLink,
} from 'lucide-react';

const CATEGORIES = [
  'Outerwear',
  'Tops',
  'Bottoms',
  'Dresses',
  'Shoes',
  'Glasses',
  'Accessories',
  'Jewelry',
  'Makeup',
];

const VTO_LAYERS = [
  { value: 'upper-body', label: 'Upper Body' },
  { value: 'lower-body', label: 'Lower Body' },
  { value: 'glasses', label: 'Eyewear / Face' },
  { value: 'feet', label: 'Footwear' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'neck', label: 'Neck / Jewelry' },
  { value: 'face', label: 'Beauty / Face' },
];

const LOCAL_IMAGE_PRESETS = [
  { label: 'Wool Coat', url: '/src/assets/products/minimal-wool-coat.png' },
  { label: 'Denim Jacket', url: '/src/assets/products/contour-denim-jacket.png' },
  { label: 'Cashmere Knit', url: '/src/assets/images/product_cashmere_sweater_1796735948357.jpg' },
  { label: 'Linen Shirt', url: '/src/assets/products/studio-linen-shirt.png' },
  { label: 'Silk Dress', url: '/src/assets/products/silk-midi-dress.png' },
  { label: 'Pleated Trousers', url: '/src/assets/images/product_tailored_trousers_1796735946334.jpg' },
  { label: 'Nappa Sneakers', url: '/src/assets/images/product_footwear_sneakers_1796734302969.jpg' },
  { label: 'Titanium Aviators', url: '/src/assets/images/product_aviator_eyewear_1796735946753.jpg' },
  { label: 'Square Optical', url: '/src/assets/images/product_square_optical_1796735947482.jpg' },
  { label: 'Obsidian Tote', url: '/src/assets/images/product_obsidian_tote_1796735947253.jpg' },
  { label: 'Gold Necklace', url: '/src/assets/products/gold-layered-necklace.jpg' },
];

export default function AdminPage() {
  const {
    products = [],
    addProduct,
    updateProduct,
    deleteProduct,
    refreshProducts,
    loading: productsLoading,
  } = useProducts() || {};

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('inventory');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [toast, setToast] = useState({ message: '', tone: 'ok' });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Outerwear',
    price: '',
    inventory: '50',
    badge: 'New Arrival',
    vtoType: 'upper-body',
    image: LOCAL_IMAGE_PRESETS[0].url,
    description: '',
  });

  const safeProducts = Array.isArray(products) ? products : [];
  const filteredProducts = safeProducts.filter(
    (p) =>
      p &&
      p.name &&
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const [adminOrders, setAdminOrders] = useState([
    {
      id: 'LX-84920',
      customer: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      date: 'Aug 10, 2026',
      total: 186.0,
      status: 'Shipped',
      items: 'Minimal Charcoal Wool Coat (M)',
    },
    {
      id: 'LX-84919',
      customer: 'Sophia Chen',
      email: 'sophia.c@example.com',
      date: 'Aug 09, 2026',
      total: 245.0,
      status: 'Processing',
      items: 'Emerald Silk Bias-Cut Midi Dress (S)',
    },
    {
      id: 'LX-84918',
      customer: 'Marcus Vance',
      email: 'm.vance@example.com',
      date: 'Aug 08, 2026',
      total: 92.0,
      status: 'Delivered',
      items: 'Contour Denim Trucker Jacket (L)',
    },
    {
      id: 'LX-84917',
      customer: 'Emma Watson',
      email: 'emma.w@example.com',
      date: 'Aug 07, 2026',
      total: 134.0,
      status: 'Delivered',
      items: 'Studio Linen Button Shirt (XS)',
    },
  ]);

  const [customersList, setCustomersList] = useState([
    {
      id: 1,
      name: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      joined: 'Jan 2026',
      ordersCount: 4,
      totalSpent: 657.0,
      status: 'VIP Member',
      avatar: 'AJ',
    },
    {
      id: 2,
      name: 'Sophia Chen',
      email: 'sophia.c@example.com',
      joined: 'Mar 2026',
      ordersCount: 2,
      totalSpent: 420.0,
      status: 'Active',
      avatar: 'SC',
    },
    {
      id: 3,
      name: 'Marcus Vance',
      email: 'm.vance@example.com',
      joined: 'May 2026',
      ordersCount: 3,
      totalSpent: 310.0,
      status: 'Active',
      avatar: 'MV',
    },
    {
      id: 4,
      name: 'Emma Watson',
      email: 'emma.w@example.com',
      joined: 'Jul 2026',
      ordersCount: 1,
      totalSpent: 134.0,
      status: 'New User',
      avatar: 'EW',
    },
  ]);

  useEffect(() => {
    if (selectedTab === 'orders') {
      (async () => {
        const { data, error } = await api.orders.getAll();
        if (!error && Array.isArray(data) && data.length > 0) {
          const formatted = data.map((o) => ({
            id: o._id || o.id,
            customer: o.user?.name || o.shippingDetails?.fullName || 'Registered User',
            email: o.user?.email || 'customer@fitsy.studio',
            date: o.createdAt
              ? new Date(o.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Recent',
            total: Number(o.totalPrice) || 0,
            status: o.status || 'Processing',
            items:
              (o.items || []).map((it) => it.name || it.productId?.name || 'Garment').join(', ') ||
              'Tailored Piece',
          }));
          setAdminOrders(formatted);
        }
      })();
    } else if (selectedTab === 'customers') {
      (async () => {
        const { data, error } = await api.auth.getAllUsers();
        if (!error && Array.isArray(data) && data.length > 0) {
          const formatted = data.map((u, index) => ({
            id: u._id || u.id || index + 1,
            name: u.name || 'Fitsy Member',
            email: u.email,
            joined: u.createdAt
              ? new Date(u.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })
              : '2026',
            ordersCount: u.isAdmin ? 0 : 2,
            totalSpent: u.isAdmin ? 0 : 240.0,
            status: u.isAdmin ? 'Admin' : 'Active',
            avatar: (u.name || 'US')
              .split(' ')
              .map((n) => n[0])
              .join('')
              .substring(0, 2)
              .toUpperCase(),
          }));
          setCustomersList(formatted);
        }
      })();
    }
  }, [selectedTab]);

  function showToast(message, tone = 'ok') {
    setToast({ message, tone });
    setTimeout(() => setToast({ message: '', tone: 'ok' }), 3800);
  }

  function handleFileImageUpload(e, onImageLoaded) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Please select an image smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormError('');
        onImageLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleAddProductSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!newProduct.name.trim() || !newProduct.price) {
      setFormError('Product Name and Price are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await addProduct(newProduct);
      if (!res?.success) {
        setFormError(res?.error || 'Failed to add product.');
        setIsSubmitting(false);
        return;
      }
      setIsAddModalOpen(false);
      showToast(`Added "${newProduct.name}" to live catalog`);
      setNewProduct({
        name: '',
        category: 'Outerwear',
        price: '',
        inventory: '50',
        badge: 'New Arrival',
        vtoType: 'upper-body',
        image: LOCAL_IMAGE_PRESETS[0].url,
        description: '',
      });
    } catch {
      setFormError('Unable to create product right now.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditProductSubmit(e) {
    e.preventDefault();
    if (!editingProduct) return;
    setFormError('');
    setIsSubmitting(true);
    try {
      const targetId = editingProduct._id || editingProduct.id;
      const res = await updateProduct(targetId, {
        name: editingProduct.name,
        category: editingProduct.category,
        price: Number(editingProduct.price) || 0,
        inventory: Number(editingProduct.inventory) || 0,
        badge: editingProduct.badge,
        vtoType: editingProduct.vtoType,
        image: editingProduct.image,
        description: editingProduct.description,
      });
      if (!res?.success) {
        setFormError(res?.error || 'Failed to save changes.');
        setIsSubmitting(false);
        return;
      }
      showToast(`Updated "${editingProduct.name}"`);
      setEditingProduct(null);
    } catch {
      setFormError('Unable to update piece details.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete(product) {
    const targetId = product._id || product.id;
    try {
      const res = await deleteProduct(targetId);
      setConfirmDeleteId(null);
      if (!res?.success) {
        showToast(res?.error || 'Failed to remove product — check admin sign-in.', 'err');
        return;
      }
      showToast(`Removed "${product.name}" from catalog`);
    } catch {
      showToast('Failed to remove product', 'err');
    }
  }

  async function handleOrderStatusChange(orderId, newStatus) {
    setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    try {
      if (orderId && !String(orderId).startsWith('LX-')) {
        await api.orders.updateStatus(orderId, newStatus);
      }
      showToast(`Order #${orderId} updated to ${newStatus}`);
    } catch {
      showToast(`Order #${orderId} set to ${newStatus}`);
    }
  }

  function handleToggleCustomerStatus(customerId) {
    setCustomersList((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          const nextStatus =
            c.status === 'VIP Member' ? 'Active' : c.status === 'Active' ? 'Suspended' : 'VIP Member';
          showToast(`${c.name} tier updated to ${nextStatus}`);
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] min-h-screen pb-20">
      {toast.message && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-[var(--shadow-modal)] text-xs font-medium flex items-center gap-2.5 ${
            toast.tone === 'err'
              ? 'bg-[var(--status-err-bg)] border-[var(--status-err)] text-[var(--status-err)]'
              : 'bg-[var(--ink)] text-[var(--bg)] border-[var(--line-strong)]'
          }`}
        >
          {toast.tone === 'err' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[var(--status-ok)] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Atmospheric Header */}
      <header className="atelier-mesh py-10 md:py-12 border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="font-editorial text-4xl md:text-5xl font-bold tracking-tight text-[var(--ink)]">
              Inventory &amp; Operations
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/catalog"
              className="min-h-[44px] px-4 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-elevated)]/80 hover:border-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-colors"
            >
              <span>View Catalog</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={async () => {
                if (refreshProducts) await refreshProducts();
                showToast('Catalog synchronized');
              }}
              className="min-h-[44px] px-4 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-elevated)]/80 hover:border-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${productsLoading ? 'animate-spin text-[var(--accent)]' : ''}`}
              />
              <span>Sync</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setIsAddModalOpen(true);
              }}
              className="min-h-[44px] px-5 rounded-lg atelier-btn-gradient text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-opacity hover:opacity-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: TrendingUp,
              label: 'Sales Volume',
              value: '$48,920.50',
              note: '+18.4% monthly',
              tone: 'text-[var(--status-ok)]',
            },
            {
              icon: Sparkles,
              label: 'Try-On Conversion',
              value: '34.2%',
              note: '+12.0% lift',
              tone: 'text-[var(--status-ok)]',
            },
            {
              icon: Package,
              label: 'Active Pieces',
              value: String(safeProducts.length),
              note: 'Catalog synchronized',
              tone: 'text-[var(--accent)]',
            },
            {
              icon: Clock,
              label: 'Canvas Latency',
              value: '0.84s',
              note: 'Real-time alignment',
              tone: 'text-[var(--ink-muted)]',
            },
          ].map(({ icon: Icon, label, value, note, tone }) => (
            <div
              key={label}
              className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--line)] space-y-2"
            >
              <div className="flex items-center justify-between text-[var(--ink-muted)]">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{label}</span>
                <Icon className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <p className="font-mono text-2xl font-medium tabular-nums text-[var(--ink)]">{value}</p>
              <p className={`text-xs font-medium ${tone}`}>{note}</p>
            </div>
          ))}
        </div>

        {/* Workspace Container */}
        <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--line)] p-6 space-y-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-[var(--line)] pb-4 gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'inventory', label: `Inventory (${filteredProducts.length})`, icon: Package },
                { id: 'orders', label: `Orders (${adminOrders.length})`, icon: ShoppingBag },
                { id: 'customers', label: `Members (${customersList.length})`, icon: Users },
                { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              ].map(({ id, label, icon: Icon }) => {
                const active = selectedTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedTab(id)}
                    className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-all cursor-pointer border ${
                      active
                        ? 'atelier-btn-gradient border-transparent'
                        : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {selectedTab === 'inventory' && (
              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter pieces by name or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full min-h-[40px] pl-9 pr-4 rounded-lg bg-[var(--bg)] border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            )}
          </div>

          {/* Inventory Tab */}
          {selectedTab === 'inventory' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[var(--bg-subtle)] font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    <th className="p-3.5 font-medium">Piece</th>
                    <th className="p-3.5 font-medium">Category</th>
                    <th className="p-3.5 font-medium">Price</th>
                    <th className="p-3.5 font-medium">Stock</th>
                    <th className="p-3.5 font-medium">VTO Layer</th>
                    <th className="p-3.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredProducts.map((product) => {
                    const pid = product._id || product.id;
                    const confirmingDelete = confirmDeleteId === pid;
                    return (
                      <tr key={pid} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-14 rounded-lg bg-[var(--bg-subtle)] border border-[var(--line)] overflow-hidden shrink-0">
                              <ProductImage
                                product={product}
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-sm text-[var(--ink)] truncate">
                                {product.name}
                              </p>
                              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                                {product.badge || 'Standard Edition'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 text-[var(--ink-muted)]">{product.category}</td>
                        <td className="p-3.5 font-mono tabular-nums font-medium text-[var(--ink)]">
                          ${Number(product.price || 0).toFixed(2)}
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-[var(--ink-muted)]">
                          {product.inventory ?? 24} units
                        </td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[var(--status-ok-bg)] text-[var(--status-ok)] font-mono text-[10px] uppercase tracking-[0.12em]">
                            {product.vtoType || 'upper-body'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          {confirmingDelete ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(product)}
                                className="px-3 py-1.5 rounded-md bg-[var(--status-err)] text-white font-mono text-[10px] uppercase tracking-[0.1em] cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3 py-1.5 rounded-md border border-[var(--line)] text-[var(--ink-muted)] font-mono text-[10px] uppercase tracking-[0.1em] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setFormError('');
                                  setEditingProduct({ ...product });
                                }}
                                className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-transparent hover:border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                                title="Edit product"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(pid)}
                                className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-transparent hover:border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--status-err)] cursor-pointer"
                                title="Remove product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Orders Tab */}
          {selectedTab === 'orders' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Total Orders
                  </p>
                  <p className="font-mono text-xl tabular-nums font-medium mt-1">
                    {adminOrders.length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[var(--status-warn-bg)] border border-[var(--status-warn)]/25 text-[var(--status-warn)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]">Processing</p>
                  <p className="font-mono text-xl tabular-nums font-medium mt-1">
                    {adminOrders.filter((o) => o.status === 'Processing').length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-[var(--accent)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]">In Transit</p>
                  <p className="font-mono text-xl tabular-nums font-medium mt-1">
                    {adminOrders.filter((o) => o.status === 'Shipped').length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[var(--status-ok-bg)] border border-[var(--status-ok)]/25 text-[var(--status-ok)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]">Delivered</p>
                  <p className="font-mono text-xl tabular-nums font-medium mt-1">
                    {adminOrders.filter((o) => o.status === 'Delivered').length}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] bg-[var(--bg-subtle)] font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      <th className="p-3.5 font-medium">Reference</th>
                      <th className="p-3.5 font-medium">Customer</th>
                      <th className="p-3.5 font-medium">Items</th>
                      <th className="p-3.5 font-medium">Date</th>
                      <th className="p-3.5 font-medium">Total</th>
                      <th className="p-3.5 font-medium">Status</th>
                      <th className="p-3.5 text-right font-medium">Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {adminOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                        <td className="p-3.5 font-mono tabular-nums font-medium text-[var(--ink)]">
                          #{order.id}
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium text-[var(--ink)]">{order.customer}</p>
                          <p className="font-mono text-[10px] text-[var(--ink-faint)]">{order.email}</p>
                        </td>
                        <td className="p-3.5 text-[var(--ink-muted)]">{order.items}</td>
                        <td className="p-3.5 font-mono text-[var(--ink-muted)]">{order.date}</td>
                        <td className="p-3.5 font-mono tabular-nums font-medium text-[var(--ink)]">
                          ${order.total.toFixed(2)}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`inline-block rounded-md font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 ${
                              order.status === 'Delivered'
                                ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
                                : order.status === 'Shipped'
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            className="rounded-lg bg-[var(--bg)] border border-[var(--line)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {selectedTab === 'customers' && (
            <div className="space-y-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] bg-[var(--bg-subtle)] font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      <th className="p-3.5 font-medium">Member</th>
                      <th className="p-3.5 font-medium">Email</th>
                      <th className="p-3.5 font-medium">Joined</th>
                      <th className="p-3.5 font-medium">Orders</th>
                      <th className="p-3.5 font-medium">Spend</th>
                      <th className="p-3.5 font-medium">Tier</th>
                      <th className="p-3.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {customersList.map((c) => (
                      <tr key={c.id} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-[11px] font-medium flex items-center justify-center shrink-0">
                              {c.avatar}
                            </span>
                            <span className="font-medium text-sm text-[var(--ink)]">{c.name}</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-mono text-[var(--ink-muted)]">{c.email}</td>
                        <td className="p-3.5 font-mono text-[var(--ink-muted)]">{c.joined}</td>
                        <td className="p-3.5 font-mono tabular-nums text-[var(--ink)]">
                          {c.ordersCount}
                        </td>
                        <td className="p-3.5 font-mono tabular-nums font-medium text-[var(--ink)]">
                          ${c.totalSpent.toFixed(2)}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`rounded-md font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 ${
                              c.status === 'VIP Member'
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : c.status === 'Active'
                                ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
                                : 'bg-[var(--status-err-bg)] text-[var(--status-err)]'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleCustomerStatus(c.id)}
                            className="px-3 py-1.5 rounded-lg border border-[var(--line)] hover:border-[var(--ink)] text-[10px] font-mono uppercase tracking-[0.12em] transition-colors cursor-pointer"
                          >
                            Cycle Tier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {selectedTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Total Fitting Sessions
                  </p>
                  <p className="font-mono text-2xl tabular-nums font-medium mt-1">124,592</p>
                  <p className="text-xs text-[var(--status-ok)] mt-1">+24% MoM</p>
                </div>
                <div className="p-5 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Alignment Precision
                  </p>
                  <p className="font-mono text-2xl tabular-nums font-medium text-[var(--accent)] mt-1">
                    98.4%
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Landmark calibrated</p>
                </div>
                <div className="p-5 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Render Latency
                  </p>
                  <p className="font-mono text-2xl tabular-nums font-medium mt-1">0.84s</p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Sub-second warp</p>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[var(--bg)] border border-[var(--line)] space-y-4">
                <h2 className="font-editorial text-2xl font-semibold">
                  Conversion Lift: Studio vs. Standard Browse
                </h2>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span>Try-On Studio Session</span>
                      <span className="font-mono tabular-nums text-[var(--accent)]">34.2%</span>
                    </div>
                    <div className="w-full rounded-full bg-[var(--bg-subtle)] h-2 overflow-hidden">
                      <div className="atelier-btn-gradient h-full w-[68%]" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span>Standard Catalog Browse</span>
                      <span className="font-mono tabular-nums text-[var(--ink-muted)]">14.6%</span>
                    </div>
                    <div className="w-full rounded-full bg-[var(--bg-subtle)] h-2 overflow-hidden">
                      <div className="bg-[var(--line-strong)] h-full w-[29%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 max-w-lg w-full shadow-[var(--shadow-modal)] space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <h3 className="font-editorial text-2xl font-semibold">Add Catalog Product</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Product Name *
                </span>
                <input
                  type="text"
                  required
                  placeholder="Tailored Trench Coat"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Category
                  </span>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Price ($) *
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="129"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Stock Count
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.inventory}
                    onChange={(e) => setNewProduct({ ...newProduct, inventory: e.target.value })}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    VTO Layer
                  </span>
                  <select
                    value={newProduct.vtoType}
                    onChange={(e) => setNewProduct({ ...newProduct, vtoType: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  >
                    {VTO_LAYERS.map((layer) => (
                      <option key={layer.value} value={layer.value}>
                        {layer.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Image Upload / Preview / Studio Presets */}
              <div className="space-y-2.5 p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Product Image
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-strong)] hover:border-[var(--accent)] text-[10px] font-mono uppercase tracking-[0.1em] cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileImageUpload(e, (url) =>
                          setNewProduct((prev) => ({ ...prev, image: url }))
                        )
                      }
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-16 rounded-lg overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)] shrink-0">
                    <ProductImage
                      product={newProduct}
                      src={newProduct.image}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Or paste image URL..."
                    value={newProduct.image}
                    onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                    className="flex-1 min-h-[40px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--ink)] text-xs focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {LOCAL_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNewProduct({ ...newProduct, image: preset.url })}
                      className={`px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-[0.08em] border cursor-pointer ${
                        newProduct.image === preset.url
                          ? 'atelier-btn-gradient border-transparent'
                          : 'bg-[var(--bg-elevated)] border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Description
                </span>
                <textarea
                  rows="2"
                  placeholder="Material composition, tailoring notes, and drape fit..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full p-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              {formError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-[44px] rounded-lg border border-[var(--line-strong)] text-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] rounded-lg atelier-btn-gradient text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSubmitting ? 'Saving…' : 'Add Piece'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 max-w-lg w-full shadow-[var(--shadow-modal)] space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <h3 className="font-editorial text-2xl font-semibold">Edit Product Details</h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close modal"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditProductSubmit} className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Product Title
                </span>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Category
                  </span>
                  <select
                    value={editingProduct.category || 'Outerwear'}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Price ($)
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editingProduct.price || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Stock Count
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.inventory ?? 25}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, inventory: Number(e.target.value) })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-mono text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    VTO Layer
                  </span>
                  <select
                    value={editingProduct.vtoType || 'upper-body'}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, vtoType: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  >
                    {VTO_LAYERS.map((layer) => (
                      <option key={layer.value} value={layer.value}>
                        {layer.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2 p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Product Image
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-strong)] hover:border-[var(--accent)] text-[10px] font-mono uppercase tracking-[0.1em] cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileImageUpload(e, (url) =>
                          setEditingProduct((prev) => ({ ...prev, image: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-16 rounded-lg overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)] shrink-0">
                    <ProductImage
                      product={editingProduct}
                      src={editingProduct.image}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={editingProduct.image || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, image: e.target.value })
                    }
                    className="flex-1 min-h-[40px] px-3 rounded-lg border border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--ink)] text-xs focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {formError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setEditingProduct(null)}
                  className="min-h-[44px] rounded-lg border border-[var(--line-strong)] text-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] rounded-lg atelier-btn-gradient text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSubmitting ? 'Saving…' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
