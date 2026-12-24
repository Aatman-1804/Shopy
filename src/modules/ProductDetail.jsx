import {useEffect,useState} from 'react'
import {Link,useParams,useOutletContext} from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { onAddToCart } = useOutletContext();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`https://dummyjson.com/products/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load product');
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setProduct(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleAddToCart = async () => {
    const addedToCart = await onAddToCart(product);
    if (!addedToCart) return;

    setAdded(true);
    window.setTimeout(() => setAdded(false), 800);
  };

  if (loading) {
    return (
      <p className="py-16 text-center text-[var(--muted)]">Loading product...</p>
    );
  }
  if (error) {
    return (
      <p
        className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        role="alert"
      >
        {error}
      </p>
    );
  }
  if (!product) {
    return (
      <p className="py-16 text-center text-[var(--muted)]">
        Product not found.
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text)] shadow-sm sm:p-8">
      <Link
        className="mb-5 inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--page)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] no-underline transition hover:bg-[var(--border)]"
        to="/"
      >
        ← Back to products
      </Link>

      {product.discountPercentage != null && (
        <span className="mb-3 block w-fit rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white">
          {Math.round(product.discountPercentage)}% OFF
        </span>
      )}

      <img
        className="h-64 w-full object-contain sm:h-72"
        src={product.thumbnail}
        alt={product.title}
      />
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
        {product.title}
      </h1>
      <p className="mt-3 leading-7 text-[var(--muted)]">{product.description}</p>
      <p className="mt-4 text-sm text-[var(--muted)]">
        Category: {product.category}
      </p>
      <p className="my-4 text-3xl font-extrabold text-[var(--accent)]">
        ${product.price.toFixed(2)}
      </p>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
        <p>Rating: {product.rating}</p>
        <p>In stock: {product.stock}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="w-full rounded-lg bg-[var(--accent)] px-4 py-3 font-bold text-white transition hover:brightness-90 sm:w-auto sm:min-w-48"
          type="button"
          onClick={handleAddToCart}
        >
          {added ? 'Added ✔' : 'Add to cart'}
        </button>
        <button
          className="w-full rounded-lg border border-[var(--border)] px-4 py-3 font-bold text-[var(--text)] transition hover:border-[var(--accent)] sm:w-auto"
          type="button"
          aria-pressed={isWishlisted(product.id)}
          onClick={() => toggleWishlist(product)}
        >
          {isWishlisted(product.id) ? '♥ Remove from wishlist' : '♡ Add to wishlist'}
        </button>
      </div>
    </section>
  );
}