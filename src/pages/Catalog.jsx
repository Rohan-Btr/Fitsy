import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import ProductCard from '../components/ProductCard';
import GarmentTryOn from '../components/GarmentTryOn';

const SORT_OPTIONS = ['Featured', 'Price: Low to High', 'Price: High to Low', 'Top Rated'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', 'One Size'];

export default function Catalog() {
  const { products, categories } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category');
  const initialTryOn = searchParams.get('tryon');

  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory && categories.includes(initialCategory) ? initialCategory : 'All'
  );
  const [query, setQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState('Featured');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeTryOnProduct, setActiveTryOnProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && categories.includes(paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }
  }, [searchParams, categories]);

  useEffect(() => {
    if (initialTryOn === 'active' && products.length > 0) {
      setActiveTryOnProduct(products[0]);
    }
  }, [initialTryOn, products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === 'All' || product.category === selectedCategory;
        const matchesQuery = [product.name, product.category, product.accent, product.badge]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesPrice = Number(product.price) <= maxPrice;
        const matchesSizes =
          selectedSizes.length === 0 ||
          (Array.isArray(product.sizes) && product.sizes.some((s) => selectedSizes.includes(s)));
        return matchesCategory && matchesQuery && matchesPrice && matchesSizes;
      })
      .sort((a, b) => {
        if (selectedSort === 'Top Rated') return (b.rating || 0) - (a.rating || 0);
        if (selectedSort === 'Price: Low to High') return Number(a.price) - Number(b.price);
        if (selectedSort === 'Price: High to Low') return Number(b.price) - Number(a.price);
        return 0;
      });
  }, [products, query, selectedCategory, selectedSort, maxPrice, selectedSizes]);

  function handleCategoryChange(category) {
    setSelectedCategory(category);
    const nextParams = new URLSearchParams(searchParams);
    if (category === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', category);
    }
    nextParams.delete('tryon');
    setSearchParams(nextParams);
  }

  function toggleSize(size) {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  }

  function resetAllFilters() {
    setSelectedCategory('All');
    setQuery('');
    setMaxPrice(2000);
    setSelectedSizes([]);
    setSelectedSort('Featured');
    setSearchParams({});
  }

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
        <span className="text-xs font-semibold text-[var(--ink)] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" />
          <span>Refine Selection</span>
        </span>
        <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
          {filteredProducts.length} items
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex justify-between items-center text-xs">
          <span className="font-medium text-[var(--ink)]">Price Ceiling</span>
          <span className="font-mono font-medium text-[var(--accent)] tabular-nums">${maxPrice}</span>
        </div>
        <input
          type="range"
          min="20"
          max="2000"
          step="10"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price"
          className="w-full accent-[var(--accent)] cursor-pointer"
        />
      </div>

      <div className="space-y-2.5">
        <span className="block text-xs font-medium text-[var(--ink)]">Size Availability</span>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((size) => {
            const active = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className={`py-2 px-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                  active
                    ? 'atelier-btn-gradient border-transparent'
                    : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="catalog-sort" className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink)]">
          <ArrowUpDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
          <span>Sort Order</span>
        </label>
        <select
          id="catalog-sort"
          value={selectedSort}
          onChange={(e) => setSelectedSort(e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg bg-[var(--bg)] border border-[var(--line-strong)] text-xs font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {(selectedCategory !== 'All' || query || maxPrice < 2000 || selectedSizes.length > 0) && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 rounded-lg border border-[var(--line-strong)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] min-h-screen">
      {/* Header & Search with Atmospheric Mesh */}
      <section className="relative border-b border-[var(--line)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="absolute inset-0 atelier-mesh pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink)]">
                Collection
              </h1>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md">
              Browse calibrated outerwear, eyewear, footwear, and beauty accessories. Every item supports live fitting preview.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pieces, textiles, frames..."
                aria-label="Search collection"
                className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[var(--bg)] border border-[var(--line-strong)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === category
                      ? 'atelier-btn-gradient shadow-xs'
                      : 'bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="lg:hidden mb-6 flex items-center justify-between">
          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            Showing {filteredProducts.length} pieces
          </span>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="px-4 py-2 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-elevated)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters & Sort'}</span>
          </button>
        </div>

        {mobileFiltersOpen && (
          <div className="lg:hidden mb-8 p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--line)]">
            {filterPanel}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--line)]">
            {filterPanel}
          </aside>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="p-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--line)] text-center space-y-4">
                <p className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                  No pieces match your active filters
                </p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Clear one or more constraints to return to the full studio edit.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-lg atelier-btn-gradient text-xs font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id || product._id}
                    product={product}
                    onTryOn={(p) => setActiveTryOnProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {activeTryOnProduct && (
        <GarmentTryOn
          product={activeTryOnProduct}
          onClose={() => setActiveTryOnProduct(null)}
        />
      )}
    </div>
  );
}
