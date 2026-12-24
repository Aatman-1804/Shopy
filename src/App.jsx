import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './authentication/AuthContext';
import { useAuth } from './authentication/AuthContext';
import ShopPage from './modules/ShopPage';
import Products from './modules/Products';
import ProductDetail from './modules/ProductDetail';
import Login from './authentication/Login';
import Wishlist from './modules/Wishlist';
import { WishlistProvider } from './context/WishlistContext';
import Profile from './modules/Profile';
import MyOrders from './modules/MyOrders';
import AboutUs from './modules/AboutUs';
import Cart from './modules/Cart';

function RequireAuth() {
  const { currentUser, authLoading } = useAuth();
  if (authLoading) {
    return (
      <p className="p-8 text-center text-sm text-stone-600">
        Checking your session...
      </p>
    );
  }
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<RequireAuth />}>
                <Route element={<ShopPage />}>
                  <Route index element={<Products />} />
                  <Route path="products/:id" element={<ProductDetail />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="my-orders" element={<MyOrders />} />
                  <Route path="about-us" element={<AboutUs />} />
                  <Route path="cart" element={<Cart />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}