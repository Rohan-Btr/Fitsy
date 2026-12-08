import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import AppErrorBoundary from './components/AppErrorBoundary';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ProductsProvider } from './context/ProductsContext';
import { StoreProvider } from './context/StoreContext';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductPage from './pages/ProductPage';
import AuthPage from './pages/AuthPage';
import AccountPage from './pages/AccountPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import StaticPage from './pages/StaticPage';
import AdminPage from './pages/AdminPage';
import AdminDashboard from './pages/AdminDashboard';
import { safeStorageGet, safeStorageSet } from './utils/safeStorage';
import './index.css';

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = safeStorageGet('fitsy-theme', 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    safeStorageSet('fitsy-theme', theme);
  }, [theme]);

  return (
    <AppErrorBoundary>
      <AuthProvider>
        <ProductsProvider>
          <StoreProvider>
            <Router>
              <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
                <Navbar
                  theme={theme}
                  onToggleTheme={() =>
                    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
                  }
                />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/catalog" element={<Catalog />} />
                    <Route path="/product/:id" element={<ProductPage />} />
                    <Route
                      path="/admin"
                      element={
                        <AdminRoute>
                          <AdminPage />
                        </AdminRoute>
                      }
                    />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route
                      path="/wishlist"
                      element={
                        <ProtectedRoute>
                          <WishlistPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/cart"
                      element={
                        <ProtectedRoute>
                          <CartPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/account"
                      element={
                        <ProtectedRoute>
                          <AccountPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/privacy"
                      element={
                        <StaticPage
                          title="Privacy Policy"
                          body="Fitsy stores account, wishlist, and cart data locally in this prototype. Virtual try-on frames are processed on demand without permanent server-side image storage."
                        />
                      }
                    />
                    <Route
                      path="/policy"
                      element={
                        <StaticPage
                          title="Platform Policy"
                          body="Fitsy is an interactive apparel storefront and virtual fitting prototype built for research demonstration and live garment fit evaluation."
                        />
                      }
                    />
                    <Route
                      path="/admin-dashboard"
                      element={
                        <AdminRoute>
                          <AdminDashboard />
                        </AdminRoute>
                      }
                    />
                  </Routes>
                </main>
                <Footer />
                <CartDrawer />
              </div>
            </Router>
          </StoreProvider>
        </ProductsProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
