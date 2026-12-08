import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — wraps any route that requires authentication.
 *
 * Redirects unauthenticated visitors to /auth, preserving the attempted
 * pathname in location.state.from so AuthPage can redirect back after login.
 *
 * Usage in App.jsx:
 *   <Route
 *     path="/account"
 *     element={
 *       <ProtectedRoute>
 *         <AccountPage />
 *       </ProtectedRoute>
 *     }
 *   />
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--line-strong)] border-t-[var(--accent)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth"
        state={{ from: location, notice: 'Please sign in to access your bag, saved pieces, and orders.' }}
        replace
      />
    );
  }

  return children;
}
