import { Link } from 'react-router-dom';

const linkClass =
  'whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-[var(--text)] no-underline transition hover:bg-[var(--page)]';

export default function ShopNavbar({
  searchTerm,
  onSearchChange,
  isDark,
  onToggleTheme,
  cartCount,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:px-[5%]">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          className="mr-2 text-2xl font-extrabold tracking-tight text-[var(--green)] no-underline"
          to="/"
        >
          Shopy
        </Link>

        <nav className="order-3 flex w-full flex-wrap items-center gap-1 sm:order-none sm:w-auto">
          <Link className={linkClass} to="/">
            Home
          </Link>
          <Link className={linkClass} to="/wishlist">
            Wishlist
          </Link>
          <Link className={linkClass} to="/cart">
            Cart ({cartCount})
          </Link>
          <Link className={linkClass} to="/my-orders">
            My Orders
          </Link>
          <Link className={linkClass} to="/about-us">
            About Us
          </Link>
        </nav>

        <input
          className="order-2 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--page)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)] sm:order-none sm:ml-auto sm:max-w-[280px]"
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
        />

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <Link className={linkClass} to="/profile">
            See Profile
          </Link>
          <button className={linkClass} type="button" onClick={onToggleTheme}>
            {isDark ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </div>
    </header>
  );
}