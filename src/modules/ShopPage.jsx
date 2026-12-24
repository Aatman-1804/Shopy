import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../authentication/AuthContext';
import ShopNavbar from '../components/ShopNavbar';
import { apiRequest } from '../lib/api';
import { useWishlist } from '../context/WishlistContext';

export default function ShopPage() {
  const { currentUser } = useAuth();
  const { wishlistError } = useWishlist();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDark, setIsDark] = useState(false);
  const {
    cart,
    cartCount,
    cartError,
    cartLoading,
    addToCart,
    changeQuantity,
    removeFromCart,
    syncCart,
  } = useCart();

  async function handlePlaceOrder() {
    if (!currentUser || cart.length === 0) {
      return { error: 'Your cart is empty.' };
    }

    try {
      const { order, cart: updatedCart } = await apiRequest('/orders', {
        method: 'POST',
      });
      syncCart(updatedCart);
      return { success: true, order };
    } catch (error) {
      return { error: `Could not place your order: ${error.message}` };
    }
  }

  return (
    <div className="shop-app min-h-screen" data-theme={isDark ? 'dark' : 'light'}>
      <ShopNavbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        isDark={isDark}
        onToggleTheme={() => setIsDark((current) => !current)}
        cartCount={cartCount}
      />

      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {cartError && (
          <p
            className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {cartError}
          </p>
        )}
        {wishlistError && (
          <p
            className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            Wishlist error: {wishlistError}
          </p>
        )}
        <Outlet
          context={{
            searchTerm,
            onAddToCart: addToCart,
            cart,
            cartLoading,
            onChangeQuantity: changeQuantity,
            onRemove: removeFromCart,
            onPlaceOrder: handlePlaceOrder,
          }}
        />
      </main>
    </div>
  );
}