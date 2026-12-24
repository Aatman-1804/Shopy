import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const { toggleWishlist, isWishlisted } = useWishlist();

  const handleAddToCart = async () => {
    if (adding) return;

    setAdding(true);
    try {
      const addedToCart = await onAddToCart(product);
      if (!addedToCart) return;

      setAdded(true);
      window.setTimeout(() => setAdded(false), 800);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      {product.discountPercentage != null && (
        <span className="absolute left-2.5 top-2.5 z-0 rounded-full bg-[var(--accent)] px-2.5 py-1.5 text-xs font-bold text-white">
          {Math.round(product.discountPercentage)}% OFF
        </span>
      )}

      <Link
        className="flex flex-1 flex-col text-left text-inherit no-underline"
        to={`/products/${product.id}`}
        aria-label={`View details for ${product.title}`}
      >
        <img
          className="h-48 w-full bg-white object-contain p-4"
          src={product.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-2 line-clamp-2 min-h-12 font-semibold leading-6">
            {product.title}
          </h3>
          <p className="line-clamp-3 text-sm text-[var(--muted)]">
            {product.description}
          </p>
          <strong className="mt-4 text-lg">${product.price.toFixed(2)}</strong>
        </div>
      </Link>

      <button
        className="absolute right-2.5 top-2.5 z-0 rounded-full bg-white px-2.5 py-1.5 text-xl leading-none text-red-600 shadow"
        type="button"
        aria-label={
          isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'
        }
        aria-pressed={isWishlisted(product.id)}
        onClick={() => toggleWishlist(product)}
      >
        {isWishlisted(product.id) ? '♥' : '♡'}
      </button>

      <button
        className="mx-4 mb-4 rounded-lg bg-[var(--accent)] px-4 py-2.5 font-semibold text-white transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
        type="button"
        onClick={handleAddToCart}
        disabled={adding}
      >
        {adding ? 'Adding...' : added ? 'Added ✔' : 'Add to cart'}
      </button>
    </article>
  );
}