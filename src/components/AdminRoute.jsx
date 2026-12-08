import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';

export default function AdminRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--line-strong)] border-t-[var(--accent)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[var(--bg-elevated)] border border-[var(--line)] p-8 shadow-[var(--shadow-modal)] text-center space-y-6">
          <div className="w-14 h-14 bg-[var(--status-err-bg)] text-[var(--status-err)] mx-auto flex items-center justify-center border border-[var(--status-err)]/25">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--status-err)]">
              Restricted Console
            </p>
            <h2 className="font-editorial text-3xl font-normal text-[var(--ink)]">
              Admin Access Required
            </h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Your signed-in account (<span className="font-mono text-[var(--ink)]">{user?.email}</span>) does not hold administrator permissions.
            </p>
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <Link
              to="/auth"
              state={{ mode: 'admin', from: location }}
              className="w-full min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Sign In with Admin Account
            </Link>
            <Link
              to="/"
              className="w-full min-h-[44px] border border-[var(--line-strong)] hover:border-[var(--ink)] text-[var(--ink)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
