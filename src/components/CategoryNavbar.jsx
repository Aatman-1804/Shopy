export default function CategoryNavbar({
  categories,
  selectedCategories,
  onToggleCategory,
  onClear,
}) {
  return (
    <aside
      className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-2 lg:sticky lg:top-24 lg:grid-cols-1"
      aria-label="Product categories"
    >
      <h2 className="text-lg font-bold text-[var(--text)] sm:col-span-2 lg:col-span-1">
        Categories
      </h2>

      <button
        className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
          selectedCategories.length === 0
            ? 'border-[var(--green)] bg-[var(--green)] text-white'
            : 'border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
        }`}
        type="button"
        aria-pressed={selectedCategories.length === 0}
        onClick={onClear}
      >
        All products
      </button>

      {categories.map((category) => (
        <label
          className="flex min-w-0 items-center gap-2 rounded-md px-1 py-1 text-sm text-[var(--muted)] hover:text-[var(--text)]"
          key={category}
        >
          <input
            className="accent-[var(--accent)]"
            type="checkbox"
            checked={selectedCategories.includes(category)}
            onChange={() => onToggleCategory(category)}
          />
          {category}
        </label>
      ))}
    </aside>
  );
}