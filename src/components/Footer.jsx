import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[var(--bg-elevated)] border-t border-[var(--line)] text-[var(--ink)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--line)]">
          <div className="md:col-span-4 space-y-3">
            <Link to="/" className="font-editorial text-2xl font-semibold tracking-tight text-[var(--ink)]">
              Fitsy
            </Link>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-xs">
              Tailored apparel, optical eyewear, and footwear paired with client-side proportion analysis and virtual fitting previews.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--ink)]">Storefront</h3>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              <li><Link to="/catalog" className="hover:text-[var(--ink)] transition-colors">All Pieces</Link></li>
              <li><Link to="/catalog?category=Outerwear" className="hover:text-[var(--ink)] transition-colors">Outerwear</Link></li>
              <li><Link to="/catalog?category=Tops" className="hover:text-[var(--ink)] transition-colors">Tops</Link></li>
              <li><Link to="/catalog?category=Glasses" className="hover:text-[var(--ink)] transition-colors">Eyewear</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--ink)]">Studio</h3>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              <li><Link to="/catalog?tryon=active" className="hover:text-[var(--ink)] transition-colors">Try-On Studio</Link></li>
              <li><Link to="/wishlist" className="hover:text-[var(--ink)] transition-colors">Saved Wardrobe</Link></li>
              <li><Link to="/account" className="hover:text-[var(--ink)] transition-colors">Fit Profile</Link></li>
              <li><Link to="/cart" className="hover:text-[var(--ink)] transition-colors">Shopping Bag</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--ink)]">Seasonal Dispatch</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              Receive notes on seasonal textile releases and studio fitting updates.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 py-2.5 px-3 rounded-md bg-[var(--status-ok-bg)] text-[var(--status-ok)] text-xs font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>Added to seasonal dispatch list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-md bg-[var(--bg)] border border-[var(--line-strong)] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-md bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-[var(--ink-muted)]">
          <p>© 2026 Fitsy Studio. Research &amp; Virtual Fitting Prototype.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-[var(--ink)] transition-colors">Privacy</Link>
            <Link to="/policy" className="hover:text-[var(--ink)] transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
