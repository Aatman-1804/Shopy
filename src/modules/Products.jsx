import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import CategoryNavbar from '../components/CategoryNavbar';

let productsRequest;

function fetchProducts() {
  if (!productsRequest) {
    productsRequest = fetch(
      'https://dummyjson.com/products')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load products');
        return response.json();
      })
      .then((data) => data.products)
      .catch((error) => {
        productsRequest = null;
        throw error;
      });
  }

  return productsRequest;
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const { searchTerm = '', onAddToCart } = useOutletContext();

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = [...new Set(products.map((product) => product.category))].sort();
  const toggleCategory = (category) => {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  };

  const query = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(product.category);

    const matchesSearch =
      !query ||
      `${product.title} ${product.description} ${product.category}`
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'discount-desc':
        return (b.discountPercentage ?? 0) - (a.discountPercentage ?? 0);
      case 'rating-desc':
        return (b.rating ?? 0) - (a.rating ?? 0);
      case 'title-asc':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <p className="py-16 text-center text-[var(--muted)]">
        Loading products...
      </p>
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

  return (
    <section>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <CategoryNavbar
          categories={categories}
          selectedCategories={selectedCategories}
          onToggleCategory={toggleCategory}
          onClear={() => setSelectedCategories([])}
        />

        <div>
          <div className="mb-4 flex flex-wrap gap-3">
            <label className="text-sm text-[var(--text)]">
              Sort by
              <select
                className="ml-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="default">Choose Filter</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
                <option value="discount-desc">Discount</option>
                <option value="rating-desc">Rating: High to low</option>
                <option value="title-asc">A to Z</option>
              </select>
            </label>

          </div>

          <p className="mb-3 text-sm text-[var(--muted)]">
            {sortedProducts.length} products
          </p>

          {sortedProducts.length === 0 ? (
            <p className="py-10 text-center text-[var(--muted)]">
              No products match these filters.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
