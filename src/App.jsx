import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { AuthProvider, RequireRole } from './auth.jsx';
import LoadingOverlay from './LoadingOverlay.jsx';
import UserMenu from './UserMenu.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

const only = (role, page) => <RequireRole role={role}>{page}</RequireRole>;

export default function App() {
  return (
    <BrowserRouter>
      <LoadingOverlay />
      <AuthProvider>
        <header className="header">
          <Link className="brand" to="/">
            Portocalla
          </Link>
          <UserMenu />
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:id" element={<ProductPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={only('customer', <ProfilePage />)} />
            <Route path="/my-orders" element={only('customer', <OrdersPage title="My orders" />)} />
            <Route path="/admin/categories" element={only('admin', <CategoriesPage />)} />
            <Route path="/admin/products" element={only('admin', <ProductsPage />)} />
            <Route
              path="/admin/orders"
              element={only('admin', <OrdersPage title="Orders" forAdmin />)}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
