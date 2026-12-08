import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  CheckCircle2,
  Package,
  Plus,
  Edit3,
  Smartphone,
  Truck,
  AlertCircle,
} from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import StripePaymentForm from '../components/StripePaymentForm';
import ProductImage from '../components/ProductImage';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

export default function CheckoutPage() {
  const { cartItems, clearCartLocal } = useStore();
  const { user, updateAddress } = useAuth();

  const savedAddresses = user?.shippingAddresses || [];

  const [checkoutStep, setCheckoutStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(
    savedAddresses.length > 0 ? 0 : null
  );
  const [showNewForm, setShowNewForm] = useState(savedAddresses.length === 0);
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    phoneNumber: '',
  });

  const [saveLoading, setSaveLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  const subtotal = useMemo(
    () =>
      (cartItems || []).reduce(
        (total, item) => total + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0
      ),
    [cartItems]
  );
  const shippingFee = subtotal > 120 || subtotal === 0 ? 0 : 15;
  const totalPrice = Math.max(0, subtotal + shippingFee);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.address || !formData.city || !formData.postalCode || !formData.country) {
      setError('Please complete Full Name, Street Address, City, Postal Code, and Country.');
      return;
    }

    setSaveLoading(true);
    setError(null);

    const { success: saved, message: saveError } = await updateAddress(formData);
    setSaveLoading(false);

    if (saved) {
      setFormData({
        fullName: '',
        address: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        phoneNumber: '',
      });
      const nextIndex = (user?.shippingAddresses || savedAddresses).length;
      setSelectedAddressIndex(nextIndex);
      setShowNewForm(false);
    } else {
      setError(saveError || 'Could not save shipping address.');
    }
  };

  const handleContinueToReview = () => {
    if (selectedAddressIndex === null || !savedAddresses[selectedAddressIndex]) {
      setError('Select or add a shipping address before continuing.');
      return;
    }
    setError(null);
    setCheckoutStep(2);
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      setError('Your bag is empty.');
      return;
    }
    setOrderLoading(true);
    setError(null);

    const shippingDetails = savedAddresses[selectedAddressIndex];
    const orderItems = cartItems.map((item) => ({
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
      price: item.price,
    }));

    const { error: apiError } = await api.orders.create({
      items: orderItems,
      shippingDetails,
      totalPrice,
      paymentMethod,
    });

    setOrderLoading(false);
    if (apiError) {
      const isAuthError =
        apiError.toLowerCase().includes('not authorized') ||
        apiError.toLowerCase().includes('no token') ||
        apiError.toLowerCase().includes('token failed');
      setError(isAuthError ? 'Your session expired. Please sign in again.' : apiError);
    } else {
      setSuccess(true);
      clearCartLocal();
    }
  };

  const handleInitiateStripePayment = async () => {
    if (!stripePromise) {
      setError('Stripe publishable key is not configured. Use Cash on Delivery or configure VITE_STRIPE_PUBLISHABLE_KEY.');
      return;
    }
    if (cartItems.length === 0) {
      setError('Your bag is empty.');
      return;
    }
    setOrderLoading(true);
    setError(null);

    const shippingDetails = savedAddresses[selectedAddressIndex];
    const orderItems = cartItems.map((item) => ({
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
      price: item.price,
    }));

    const { data, error: apiError } = await api.orders.createPaymentIntent({
      items: orderItems,
      shippingDetails,
      totalPrice,
      paymentMethod,
    });

    setOrderLoading(false);
    if (apiError) {
      setError(apiError);
    } else {
      setClientSecret(data.clientSecret);
    }
  };

  const handleStripeSuccess = async () => {
    setSuccess(true);
    await clearCartLocal();
  };

  const handleStripeError = (message) => {
    setError(message);
  };

  if (success) {
    return (
      <div className="bg-[var(--bg)] text-[var(--ink)] min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[var(--bg-elevated)] border border-[var(--line)] p-8 md:p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[var(--status-ok)] mx-auto" />
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--status-ok)]">
              Order Confirmed
            </p>
            <h1 className="font-editorial text-4xl font-normal text-[var(--ink)]">
              Thank you for your order
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Your order has been queued for dispatch. You can track status updates in your member profile.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/account"
              className="flex-1 min-h-[44px] border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] flex items-center justify-center"
            >
              View Account
            </Link>
            <Link
              to="/catalog"
              className="flex-1 min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] flex items-center justify-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-[var(--bg)] text-[var(--ink)] py-16 px-4 sm:px-6 lg:px-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="font-editorial text-4xl md:text-5xl font-normal">Checkout</h1>
          <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-12 text-center space-y-4">
            <p className="text-sm text-[var(--ink-muted)]">Your shopping bag is currently empty.</p>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center min-h-[44px] px-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Browse Collection
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeAddress = savedAddresses[selectedAddressIndex];

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] py-10 md:py-14 px-4 sm:px-6 lg:px-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          {checkoutStep === 1 ? (
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink)] mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Bag
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setCheckoutStep(1)}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink)] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Shipping Address
            </button>
          )}
          <h1 className="font-editorial text-4xl md:text-5xl font-normal tracking-tight">
            Secure Checkout
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-6 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 flex items-center justify-center font-mono text-xs tabular-nums ${
                checkoutStep >= 1
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border border-[var(--line)] text-[var(--ink-muted)]'
              }`}
            >
              1
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">Shipping</span>
          </div>
          <div className="h-px w-10 bg-[var(--line-strong)]" />
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 flex items-center justify-center font-mono text-xs tabular-nums ${
                checkoutStep === 2
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border border-[var(--line)] text-[var(--ink-muted)]'
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                checkoutStep === 2 ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              Review &amp; Pay
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {checkoutStep === 1 && (
              <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 space-y-6">
                <h2 className="font-editorial text-2xl font-normal flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--accent)]" /> Shipping Destination
                </h2>

                {savedAddresses.length > 0 && !showNewForm && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      {savedAddresses.map((addr, idx) => {
                        const isSelected = selectedAddressIndex === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedAddressIndex(idx)}
                            className={`w-full text-left p-4 border transition-colors cursor-pointer space-y-1 ${
                              isSelected
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-[var(--ink)]">
                                {addr.fullName}
                              </span>
                              {isSelected && <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />}
                            </div>
                            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                              {addr.address}, {addr.city}
                              {addr.state ? `, ${addr.state}` : ''} {addr.postalCode}, {addr.country}
                            </p>
                            {addr.phoneNumber && (
                              <p className="font-mono text-[11px] text-[var(--ink-faint)]">
                                {addr.phoneNumber}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNewForm(true)}
                      className="min-h-[44px] px-4 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Another Address
                    </button>
                  </div>
                )}

                {showNewForm && (
                  <div className="space-y-4">
                    {savedAddresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewForm(false)}
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to saved addresses
                      </button>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { label: 'Full Name *', name: 'fullName', placeholder: 'Jordan Mercer', span: true },
                        { label: 'Street Address *', name: 'address', placeholder: '123 Mercer Street', span: true },
                        { label: 'City *', name: 'city', placeholder: 'New York', span: false },
                        { label: 'State / Province', name: 'state', placeholder: 'NY', span: false },
                        { label: 'Postal Code *', name: 'postalCode', placeholder: '10012', span: false },
                        { label: 'Country *', name: 'country', placeholder: 'United States', span: false },
                        { label: 'Phone Number', name: 'phoneNumber', placeholder: '+1 555 000 0000', span: true },
                      ].map(({ label, name, placeholder, span }) => (
                        <label key={name} className={`block space-y-1.5 ${span ? 'sm:col-span-2' : ''}`}>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                            {label}
                          </span>
                          <input
                            type="text"
                            name={name}
                            value={formData[name]}
                            onChange={handleChange}
                            placeholder={placeholder}
                            className="w-full min-h-[44px] px-3.5 py-2 border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                          />
                        </label>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveAddress}
                      disabled={saveLoading}
                      className="w-full min-h-[44px] bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--bg)] hover:text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                    >
                      {saveLoading ? 'Saving Address…' : 'Save & Select Address'}
                    </button>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-2 p-3 bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {!showNewForm && (
                  <button
                    type="button"
                    onClick={handleContinueToReview}
                    disabled={selectedAddressIndex === null}
                    className="w-full min-h-[46px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    Continue to Review
                  </button>
                )}
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-6">
                <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-2xl font-normal flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--accent)]" /> Shipping To
                    </h2>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Change
                    </button>
                  </div>
                  {activeAddress && (
                    <div className="p-4 bg-[var(--bg)] border border-[var(--line)] text-xs text-[var(--ink-muted)] space-y-1">
                      <p className="text-sm font-medium text-[var(--ink)]">{activeAddress.fullName}</p>
                      <p>
                        {activeAddress.address}, {activeAddress.city}
                        {activeAddress.state ? `, ${activeAddress.state}` : ''} {activeAddress.postalCode},{' '}
                        {activeAddress.country}
                      </p>
                      {activeAddress.phoneNumber && (
                        <p className="font-mono text-[var(--ink-faint)]">{activeAddress.phoneNumber}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-[var(--bg-elevated)] border border-[var(--line)] p-6 space-y-4">
                  <h2 className="font-editorial text-2xl font-normal flex items-center gap-2">
                    <Package className="w-4 h-4 text-[var(--accent)]" /> Bag Items
                  </h2>
                  <div className="divide-y divide-[var(--line)]">
                    {cartItems.map((item) => (
                      <div key={`${item.productId}-${item.size}`} className="py-3.5 flex items-center gap-4">
                        <div className="w-16 h-20 bg-[var(--bg-subtle)] border border-[var(--line)] overflow-hidden shrink-0">
                          <ProductImage
                            product={item}
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[var(--ink)] truncate">{item.name}</p>
                          <p className="font-mono text-xs text-[var(--ink-muted)] mt-0.5">
                            Size {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <p className="font-mono text-sm tabular-nums font-medium text-[var(--ink)]">
                          ${((Number(item.price) || 0) * (Number(item.quantity) || 1)).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[var(--bg-elevated)] border border-[var(--line)] p-6 md:p-8 space-y-6">
            <h2 className="font-editorial text-2xl font-normal border-b border-[var(--line)] pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">
                  Subtotal ({cartItems.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0)} items)
                </span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">Shipping</span>
                <span className="font-mono tabular-nums text-[var(--status-ok)]">
                  {shippingFee === 0 ? 'Complimentary' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--line)] pt-4 flex justify-between items-baseline">
              <span className="text-sm font-semibold uppercase tracking-[0.12em]">Total</span>
              <span className="font-mono text-2xl tabular-nums font-medium text-[var(--accent)]">
                ${totalPrice.toFixed(2)}
              </span>
            </div>

            {checkoutStep === 2 && (
              <div className="space-y-3 pt-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Payment Method
                </p>
                {[
                  {
                    value: 'Credit / Debit Card',
                    label: 'Credit / Debit Card',
                    sub: 'Visa, Mastercard, Amex',
                    icon: CreditCard,
                  },
                  {
                    value: 'UPI / Digital Wallet',
                    label: 'UPI / Digital Wallet',
                    sub: 'Instant mobile authorization',
                    icon: Smartphone,
                  },
                  {
                    value: 'Cash on Delivery',
                    label: 'Cash on Delivery',
                    sub: 'Pay upon delivery arrival',
                    icon: Truck,
                  },
                ].map(({ value, label, sub, icon: Icon }) => {
                  const selected = paymentMethod === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(value);
                        setClientSecret(null);
                      }}
                      className={`w-full text-left p-3.5 border flex items-center gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${selected ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[var(--ink)]">{label}</p>
                        <p className="text-[11px] text-[var(--ink-muted)]">{sub}</p>
                      </div>
                      <span
                        className={`w-3.5 h-3.5 rounded-full border shrink-0 ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)]'
                            : 'border-[var(--line-strong)]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {error && checkoutStep === 2 && (
              <div className="flex items-start gap-2 p-3 bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {checkoutStep === 2 && !clientSecret && (
              <button
                type="button"
                onClick={paymentMethod === 'Cash on Delivery' ? handlePlaceOrder : handleInitiateStripePayment}
                disabled={orderLoading}
                className="w-full min-h-[46px] flex items-center justify-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span className="tabular-nums">
                  {orderLoading
                    ? 'Processing…'
                    : paymentMethod === 'Cash on Delivery'
                    ? 'Confirm & Place Order'
                    : `Continue to Pay $${totalPrice.toFixed(2)}`}
                </span>
              </button>
            )}

            {checkoutStep === 2 && clientSecret && stripePromise && (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: { theme: 'stripe', variables: { borderRadius: '0px' } },
                }}
              >
                <StripePaymentForm
                  clientSecret={clientSecret}
                  paymentMethod={paymentMethod}
                  userInfo={{ name: user?.name, email: user?.email, total: totalPrice }}
                  returnUrl={`${window.location.origin}/checkout`}
                  onSuccess={handleStripeSuccess}
                  onError={handleStripeError}
                />
              </Elements>
            )}

            {checkoutStep === 1 && (
              <p className="text-xs text-[var(--ink-muted)] text-center">
                Confirm your shipping destination to select payment.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
