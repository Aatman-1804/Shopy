import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../authentication/AuthContext';
import { apiRequest } from '../lib/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { currentUser, authLoading } = useAuth();
  const [cart, setCart] = useState([]);
  const [loadedForUserId, setLoadedForUserId] = useState(null);
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    let active = true;

    if (authLoading) return undefined;
    if (!currentUser) return undefined;

    apiRequest('/cart')
      .then(({ cart: savedCart }) => {
        if (active) {
          setCart(savedCart);
          setLoadedForUserId(currentUser.id);
          setCartError('');
        }
      })
      .catch((error) => {
        if (active) {
          setCartError(error.message);
          setLoadedForUserId(currentUser.id);
        }
      });

    return () => {
      active = false;
    };
  }, [currentUser, authLoading]);

  async function updateCart(path, options) {
    setCartError('');
    try {
      const { cart: updatedCart } = await apiRequest(path, options);
      syncCart(updatedCart);
      return true;
    } catch (error) {
      setCartError(error.message);
      return false;
    }
  }

  function syncCart(updatedCart) {
    if (!currentUser) return;
    setCart(updatedCart);
    setLoadedForUserId(currentUser.id);
    setCartError('');
  }

  function addToCart(product) {
    return updateCart('/cart/items', {
      method: 'POST',
      body: {
        productId: product.id,
        quantity: 1,
      },
    });
  }

  async function changeQuantity(productId, amount) {
    const item = cart.find(
      (cartItem) => String(cartItem.id) === String(productId)
    );

    if (!item) return false;

    return updateCart(`/cart/items/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: { quantity: Math.max(0, item.quantity + amount) },
    });
  }

  function removeFromCart(productId) {
    return updateCart(`/cart/items/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  }

  function clearCart() {
    return updateCart('/cart', { method: 'DELETE' });
  }

  const currentCart =
    currentUser && loadedForUserId === currentUser.id ? cart : [];
  const cartLoading =
    authLoading || Boolean(currentUser && loadedForUserId !== currentUser.id);
  const cartCount = currentCart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart: currentCart,
        cartCount,
        cartLoading,
        cartError,
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}