import { Link, useOutletContext } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { wishlist, wishlistLoading, wishlistError } = useWishlist();
  const { onAddToCart } = useOutletContext();

  return (
    <section>
      <h1 className="text-2xl font-bold text-[var(--text)]">My Wishlist</h1>
      {wishlistLoading ? (
        <p className="mt-3 text-sm text-[var(--muted)]" role="status">
          Loading your wishlist...
        </p>
      ) : wishlistError ? (
        <p className="mt-3 text-sm text-[var(--muted)]">
          Could not load your wishlist. See the error message above.
        </p>
      ) : (
        <>
      <p className="mb-6 mt-1 text-sm text-[var(--muted)]">
        {wishlist.length} saved {wishlist.length === 1 ? 'product' : 'products'}
      </p>

      {wishlist.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h2 className="text-lg font-semibold text-[var(--text)]">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Save products you like and find them here later.
          </p>
          <Link
            className="mt-5 inline-block rounded-lg bg-[var(--accent)] px-4 py-2.5 font-semibold text-white no-underline"
            to="/"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {wishlist.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
        </>
      )}
    </section>
  );
}