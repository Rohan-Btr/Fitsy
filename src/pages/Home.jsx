import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Layers, Ruler, Sparkles } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import ProductCard from '../components/ProductCard';
import DesignArtShowcase from '../components/DesignArtShowcase';
import GarmentTryOn from '../components/GarmentTryOn';

const HERO_IMAGE = '/src/assets/images/hero_bright_atelier_2026_1796737382299.jpg';
const HOME_CATEGORIES = ['All', 'Outerwear', 'Tops', 'Bottoms', 'Dresses', 'Glasses'];

export default function Home() {
  const { products } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTryOnProduct, setActiveTryOnProduct] = useState(null);

  const heroProduct = products[0];

  const featuredProducts = useMemo(() => {
    const pool =
      selectedCategory === 'All'
        ? products
        : products.filter((p) => p.category === selectedCategory);
    return pool.slice(0, 6);
  }, [products, selectedCategory]);

  if (!heroProduct) return null;

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. 2026 Chromatic Gradient Split Hero + Full-Width Capability Row */}
      <section className="relative border-b border-[var(--line)] overflow-hidden">
        <div className="absolute inset-0 atelier-mesh pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center py-2 lg:py-8 space-y-6">
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.03] tracking-tight">
                <span className="atelier-text-gradient">Sculpted garments,</span> fitted on your silhouette.
              </h1>
              <p className="text-base text-[var(--ink-muted)] leading-relaxed max-w-md">
                Discover architectural wool outerwear, titanium eyewear, and Italian leather footwear—paired with interactive garment draping before checkout.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/catalog"
                  className="px-6 py-3.5 rounded-lg atelier-btn-gradient text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 shadow-sm"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTryOnProduct(heroProduct)}
                  className="px-6 py-3.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-elevated)]/80 backdrop-blur-md text-[var(--ink)] hover:border-[var(--accent)] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  <span>Open Virtual Try-On</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-full min-h-[340px] sm:min-h-[440px] lg:min-h-[520px] rounded-2xl overflow-hidden border border-[var(--line)] bg-[#e9e6df]">
                <img
                  src={HERO_IMAGE}
                  alt="Sunlit architectural fashion studio displaying tailored wool coats and ribbed knitwear"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                  <div>
                    <p className="font-editorial text-2xl sm:text-3xl font-semibold">
                      {heroProduct.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTryOnProduct(heroProduct)}
                    className="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-white/95 text-[#0b0d15] hover:bg-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Try This Piece</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Capability Strip */}
          <div className="mt-10 pt-8 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <Camera className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">01. Studio Portraits</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Upload any portrait or preview directly on studio reference models.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Layers className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">02. Drape Calibration</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Fine-tune shoulder width, garment drop, and fabric opacity live.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Ruler className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">03. Measured Cuts</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Exact chest, waist, and optical frame sizing specs on every product.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">04. Unified Bag Sync</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Move calibrated sizes cleanly from fitting bench to checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid with Interactive Category Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
              Collection Highlights
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--line)]">
              {HOME_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === category
                      ? 'atelier-btn-gradient shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <Link
              to="/catalog"
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id || product._id}
              product={product}
              onTryOn={(p) => setActiveTryOnProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 3. Interactive Generative Design Art & Silhouette Study */}
      <DesignArtShowcase
        products={products}
        onTryOn={(p) => setActiveTryOnProduct(p)}
      />

      {activeTryOnProduct && (
        <GarmentTryOn
          product={activeTryOnProduct}
          onClose={() => setActiveTryOnProduct(null)}
        />
      )}
    </div>
  );
}
