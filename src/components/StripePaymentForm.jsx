import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Lock, Smartphone, CreditCard, AlertCircle } from 'lucide-react';

const CARD_STYLE = {
  style: {
    base: {
      color: '#111214',
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      fontSize: '15px',
      fontSmoothing: 'antialiased',
      '::placeholder': { color: '#767984' },
    },
    invalid: {
      color: '#b91c1c',
      iconColor: '#b91c1c',
    },
  },
};

export default function StripePaymentForm({
  clientSecret,
  paymentMethod,
  userInfo,
  returnUrl,
  onSuccess,
  onError,
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [upiPending, setUpiPending] = useState(false);

  const isUpi = paymentMethod === 'UPI / Digital Wallet';

  const handleCardPayment = async () => {
    if (!stripe || !elements) return;
    setProcessing(true);
    setLocalError(null);

    const cardElement = elements.getElement(CardElement);

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: userInfo?.name || '',
          email: userInfo?.email || '',
        },
      },
    });

    setProcessing(false);

    if (error) {
      setLocalError(error.message);
      onError(error.message);
    } else if (paymentIntent.status === 'succeeded') {
      onSuccess(paymentIntent);
    }
  };

  const handleUpiPayment = async () => {
    if (!stripe) return;
    if (!upiId.trim() || !upiId.includes('@')) {
      setLocalError('Please enter a valid UPI ID (for example, name@upi).');
      return;
    }

    setProcessing(true);
    setLocalError(null);

    const { error, paymentIntent } = await stripe.confirmUpiPayment(clientSecret, {
      payment_method: {
        upi: { vpa: upiId.trim() },
        billing_details: {
          name: userInfo?.name || '',
          email: userInfo?.email || '',
        },
      },
      return_url: returnUrl,
    });

    setProcessing(false);

    if (error) {
      setLocalError(error.message);
      onError(error.message);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent);
    } else if (paymentIntent?.status === 'requires_action') {
      setUpiPending(true);
    }
  };

  if (upiPending) {
    return (
      <div className="p-6 bg-[var(--bg-subtle)] border border-[var(--line)] text-center space-y-3">
        <Smartphone className="w-7 h-7 text-[var(--accent)] mx-auto" />
        <p className="text-sm font-semibold text-[var(--ink)]">Approve Payment in Your UPI App</p>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
          A request has been sent to <span className="font-mono text-[var(--ink)]">{upiId}</span> for{' '}
          <span className="font-mono tabular-nums font-medium">
            ${Number(userInfo?.total || 0).toFixed(2)}
          </span>
          . Confirm in your app to complete the order.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isUpi ? (
        <div className="space-y-2">
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              <Smartphone className="w-3.5 h-3.5" /> UPI Virtual Payment Address
            </span>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="name@upi"
              className="w-full min-h-[44px] px-3.5 py-2.5 border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm font-mono focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Sandbox test handle:{' '}
            <code className="font-mono bg-[var(--bg-subtle)] px-1.5 py-0.5 border border-[var(--line)]">
              success@razorpay
            </code>
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              <CreditCard className="w-3.5 h-3.5" /> Card Information
            </span>
            <div className="px-3.5 py-3 border border-[var(--line)] bg-white">
              <CardElement options={CARD_STYLE} />
            </div>
          </label>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Test card:{' '}
            <code className="font-mono bg-[var(--bg-subtle)] px-1.5 py-0.5 border border-[var(--line)]">
              4242 4242 4242 4242
            </code>{' '}
            with any future expiry.
          </p>
        </div>
      )}

      {localError && (
        <div className="flex items-start gap-2 p-3 bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{localError}</span>
        </div>
      )}

      <button
        type="button"
        onClick={isUpi ? handleUpiPayment : handleCardPayment}
        disabled={!stripe || processing}
        className="w-full min-h-[46px] flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
      >
        <Lock className="w-3.5 h-3.5" />
        <span className="tabular-nums">
          {processing
            ? 'Authorizing…'
            : `Authorize $${Number(userInfo?.total || 0).toFixed(2)}`}
        </span>
      </button>

      <p className="text-center text-[11px] text-[var(--ink-faint)] flex items-center justify-center gap-1.5">
        <Lock className="w-3 h-3" /> Encrypted payment authorization via Stripe
      </p>
    </div>
  );
}
