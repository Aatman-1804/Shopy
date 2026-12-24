import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../authentication/AuthContext';
import { apiRequest } from '../lib/api';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { currentUser, authLoading } = useAuth();
  const userId = currentUser?.id ?? null;
  const [wishlistState, setWishlistState] = useState({
    userId: null,
    items: [],
    loading: false,
    error: '',
  });

  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;

    if (!userId) {
      setWishlistState({
        userId: null,
        items: [],
        loading: false,
        error: '',
      });
      return () => {
        active = false;
      };
    }

    setWishlistState({
      userId,
      items: [],
      loading: true,
      error: '',
    });

    apiRequest('/wishlist')
      .then(({ wishlist }) => {
        if (active) {
          setWishlistState({
            userId,
            items: wishlist,
            loading: false,
            error: '',
          });
        }
      })
      .catch((error) => {
        if (active) {
          setWishlistState({
            userId,
            items: [],
            loading: false,
            error: error.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, userId]);

  const wishlist =
    userId && wishlistState.userId === userId ? wishlistState.items : [];
  const wishlistLoading =
    authLoading ||
    Boolean(
      userId &&
        (wishlistState.userId !== userId || wishlistState.loading)
    );
  const wishlistError =
    userId && wishlistState.userId === userId ? wishlistState.error : '';

  async function toggleWishlist(product) {
    const productId = String(product.id);
    const exists = wishlist.some((item) => String(item.id) === productId);

    try {
      setWishlistState((current) =>
        current.userId === userId ? { ...current, error: '' } : current
      );

      if (exists) {
        await apiRequest(`/wishlist/items/${encodeURIComponent(productId)}`, {
          method: 'DELETE',
        });
        setWishlistState((current) =>
          current.userId === userId
            ? {
                ...current,
                items: current.items.filter(
                  (item) => String(item.id) !== productId
                ),
              }
            : current
        );
      } else {
        const { product: savedProduct } = await apiRequest('/wishlist/items', {
          method: 'POST',
          body: { productId: product.id },
        });
        setWishlistState((current) =>
          current.userId === userId &&
          !current.items.some((item) => String(item.id) === productId)
            ? { ...current, items: [...current.items, savedProduct] }
            : current
        );
      }
    } catch (error) {
      setWishlistState((current) =>
        current.userId === userId
          ? { ...current, error: error.message }
          : current
      );
    }
  }

  async function removeFromWishlist(productId) {
    const id = String(productId);

    try {
      setWishlistState((current) =>
        current.userId === userId ? { ...current, error: '' } : current
      );
      await apiRequest(`/wishlist/items/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setWishlistState((current) =>
        current.userId === userId
          ? {
              ...current,
              items: current.items.filter((item) => String(item.id) !== id),
            }
          : current
      );
    } catch (error) {
      setWishlistState((current) =>
        current.userId === userId
          ? { ...current, error: error.message }
          : current
      );
    }
  }

  function isWishlisted(productId) {
    return wishlist.some((item) => String(item.id) === String(productId));
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistLoading,
        wishlistError,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error('useWishlist must be used inside WishlistProvider');
  }

  return context;
}
