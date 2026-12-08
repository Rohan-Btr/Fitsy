import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isAuthenticated,
    user,
    adminStatus,
    login,
    register,
    setupInitialAdmin,
    loginAdmin,
    logout,
    loading,
  } = useAuth();

  const initialMode = location.state?.mode === 'admin' ? 'admin' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [feedback, setFeedback] = useState('');
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    if (location.state?.mode === 'admin') {
      setMode('admin');
    }
  }, [location.state?.mode]);

  const noticeMessage = location.state?.notice || '';

  // Redirect signed-in users unless a non-admin explicitly switched here to sign in as admin
  if (isAuthenticated && (user?.isAdmin || mode !== 'admin')) {
    const defaultDestination = user?.isAdmin ? '/admin' : '/account';
    const targetFrom = location.state?.from?.pathname;
    return <Navigate to={targetFrom && targetFrom !== '/auth' ? targetFrom : defaultDestination} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormState((currentValue) => ({
      ...currentValue,
      [name]: value,
    }));
  }

  function resolveRedirect(authenticatedUser) {
    const fromPath = location.state?.from?.pathname;
    if (authenticatedUser?.isAdmin) {
      return fromPath === '/admin' || fromPath === '/admin-dashboard' ? fromPath : '/admin';
    }
    if (fromPath && fromPath !== '/auth' && fromPath !== '/admin' && fromPath !== '/admin-dashboard') {
      return fromPath;
    }
    return '/account';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback('');

    if (mode === 'login') {
      const result = await login({
        email: formState.email,
        password: formState.password,
      });
      if (!result.success) {
        setFeedback(result.message);
        return;
      }
      navigate(resolveRedirect(result.user), { replace: true });
      return;
    }

    if (mode === 'register') {
      if (formState.password.length < 8) {
        setFeedback('Password must be at least 8 characters long.');
        return;
      }
      const result = await register({
        name: formState.name || formState.email.split('@')[0],
        email: formState.email,
        password: formState.password,
      });
      if (!result.success) {
        setFeedback(result.message);
        return;
      }
      navigate(resolveRedirect(result.user), { replace: true });
      return;
    }

    // Admin Access Mode
    if (!adminStatus.adminConfigured) {
      if (formState.password.length < 8) {
        setFeedback('Administrator passcode must be at least 8 characters long.');
        return;
      }
      const result = await setupInitialAdmin({
        name: formState.name || 'Studio Admin',
        email: formState.email,
        password: formState.password,
      });
      if (!result.success) {
        setFeedback(result.message);
        return;
      }
      navigate('/admin', { replace: true });
      return;
    }

    const result = await loginAdmin({
      email: formState.email,
      password: formState.password,
    });
    if (!result.success) {
      setFeedback(result.message);
      return;
    }
    navigate('/admin', { replace: true });
  }

  const isFirstRunSetup = mode === 'admin' && !adminStatus.adminConfigured;

  return (
    <div className="atelier-mesh text-[var(--ink)] py-12 md:py-20 px-4 sm:px-6 lg:px-10 min-h-[calc(100vh-4rem)] flex items-center">
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--bg-elevated)]/95 backdrop-blur-sm shadow-[var(--shadow-card)]">
        {/* Left Editorial Panel */}
        <section className="lg:col-span-6 p-8 md:p-12 lg:p-14 border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col justify-between gap-8 bg-[var(--bg-subtle)]/70">
          <div className="space-y-4">
            <h1 className="font-editorial text-4xl md:text-5xl font-bold tracking-tight leading-[1.06] text-[var(--ink)]">
              Manage your wardrobe, saved fits, and studio inventory.
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-md">
              Sign in or create an account to save pieces, manage your bag, place orders, and manage catalog inventory through Administrator Access.
            </p>
          </div>

          <div className="space-y-5">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--bg)]">
              <img
                src="/src/assets/images/editorial_tailoring_showcase_1796734301615.jpg"
                alt="Fitsy tailoring atelier fabric and pattern bench"
                className="w-full h-full object-cover"
              />
            </div>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
            >
              Continue browsing collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Right Form Panel */}
        <section className="lg:col-span-6 p-8 md:p-12 lg:p-14 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            {noticeMessage && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[var(--ink)] text-xs leading-relaxed">
                <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{noticeMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1 gap-1">
              {[
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
                { id: 'admin', label: 'Admin Access' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setFeedback('');
                  }}
                  className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold uppercase tracking-[0.11em] transition-all cursor-pointer ${
                    mode === tab.id
                      ? 'atelier-btn-gradient shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <h2 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
                {mode === 'login'
                  ? 'Welcome back'
                  : mode === 'register'
                  ? 'Open your profile'
                  : isFirstRunSetup
                  ? 'Set up Studio Admin'
                  : 'Administrator Sign In'}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                {mode === 'login'
                  ? 'Enter your email and password to unlock your bag and saved pieces.'
                  : mode === 'register'
                  ? 'Create a member account with a password of at least 8 characters.'
                  : isFirstRunSetup
                  ? 'Claim one-time administrator access by creating your initial admin passcode, or set ADMIN_PASSCODE in project Secrets.'
                  : adminStatus.envConfigured
                  ? 'Enter your administrator passcode configured in project Secrets to open the Studio Console.'
                  : 'Sign in with your claimed administrator credentials.'}
              </p>
            </div>

            {isAuthenticated && !user?.isAdmin && mode === 'admin' && (
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--line)] flex items-center justify-between gap-3 text-xs">
                <span className="text-[var(--ink-muted)] truncate">
                  Signed in as <strong className="text-[var(--ink)]">{user?.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-[var(--accent)] font-semibold hover:underline shrink-0 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              {(mode === 'register' || isFirstRunSetup) && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    {isFirstRunSetup ? 'Admin Name' : 'Full Name'}
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formState.name}
                    onChange={handleChange}
                    placeholder={isFirstRunSetup ? 'Studio Director' : 'Jordan Mercer'}
                    required={mode === 'register' || isFirstRunSetup}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
              )}

              {!(mode === 'admin' && adminStatus.envConfigured) && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    {isFirstRunSetup ? 'Admin Email' : 'Email Address'}
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formState.email}
                    onChange={handleChange}
                    placeholder={isFirstRunSetup ? 'director@yourstudio.com' : 'name@domain.com'}
                    required={!(mode === 'admin' && adminStatus.envConfigured)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  {mode === 'admin'
                    ? isFirstRunSetup
                      ? 'Create Admin Passcode (8+ chars)'
                      : 'Admin Passcode'
                    : 'Password'}
                </span>
                <input
                  type="password"
                  name="password"
                  value={formState.password}
                  onChange={handleChange}
                  minLength={mode === 'register' || isFirstRunSetup ? 8 : 1}
                  placeholder={
                    mode === 'register' || isFirstRunSetup
                      ? 'Minimum 8 characters'
                      : 'Enter your password'
                  }
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              {feedback && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--status-err-bg)] border border-[var(--status-err)]/30 text-[var(--status-err)] text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] px-6 py-3 rounded-lg atelier-btn-gradient disabled:opacity-50 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-95 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {mode === 'admin' && <ShieldCheck className="w-4 h-4" />}
                <span>
                  {loading
                    ? 'Please wait…'
                    : mode === 'login'
                    ? 'Sign In to Fitsy'
                    : mode === 'register'
                    ? 'Create Fitsy Account'
                    : isFirstRunSetup
                    ? 'Claim & Open Admin Console'
                    : 'Unlock Admin Console'}
                </span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
