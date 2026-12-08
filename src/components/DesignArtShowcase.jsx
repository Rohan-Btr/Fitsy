import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductImage from './ProductImage';

const ART_PLATES = [
  {
    id: 'drape',
    index: '01',
    title: 'Kinetic Drape Mesh',
    subtitle: 'Architectural shoulder & torso proportion vectors',
    category: 'Outerwear',
    gradient: 'from-blue-600/25 via-indigo-600/15 to-transparent',
    metrics: [
      { label: 'Shoulder Vector', value: '44.5 cm' },
      { label: 'Chest Ease', value: '+4.2 cm' },
      { label: 'Warp Grid', value: '32 × 32' },
    ],
  },
  {
    id: 'optical',
    index: '02',
    title: 'Optical Bridge Geometry',
    subtitle: '468-point facial landmark axis calibration',
    category: 'Glasses',
    gradient: 'from-indigo-500/25 via-sky-500/15 to-transparent',
    metrics: [
      { label: 'Bridge Span', value: '19.0 mm' },
      { label: 'Temple Angle', value: '142°' },
      { label: 'Lens Axis', value: '0.2 ms' },
    ],
  },
  {
    id: 'chromatic',
    index: '03',
    title: 'Chromatic Loom Spectrum',
    subtitle: 'Textile density & ambient studio light curve',
    category: 'Tops',
    gradient: 'from-violet-600/25 via-blue-500/15 to-transparent',
    metrics: [
      { label: 'Cotton Weight', value: '280 gsm' },
      { label: 'Knit Gauge', value: '12 gg' },
      { label: 'Light Curve', value: 'D65 Studio' },
    ],
  },
];

export default function DesignArtShowcase({ products = [], onTryOn }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const plate = ART_PLATES[activeIndex];
  const matchedProduct =
    products.find((p) => p.category === plate.category) || products[0];

  return (
    <section className="relative border-t border-[var(--line)] bg-[var(--bg-elevated)] overflow-hidden">
      <div className="absolute inset-0 atelier-mesh pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--ink)]">
              Generative Pattern &amp; Form Studies
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {ART_PLATES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-4 py-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  activeIndex === idx
                    ? 'atelier-btn-gradient border-transparent shadow-sm'
                    : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                }`}
              >
                <span className="font-mono opacity-75 mr-1.5">{item.index}</span>
                {item.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Architectural Vector Art Frame */}
          <div className="lg:col-span-7 relative rounded-2xl border border-[var(--line)] bg-[#0b0d15] text-white overflow-hidden min-h-[380px] flex flex-col justify-between p-6 sm:p-8 atelier-hairline-grid">
            <div className={`absolute inset-0 bg-gradient-to-br ${plate.gradient} pointer-events-none`} />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8aa4ff]">
                  Study {plate.index} · {plate.category}
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
                  {plate.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-white/60 tabular-nums">
                2026 ATELIER SPEC
              </span>
            </div>

            {/* Original Vector Art Canvas */}
            <div className="relative z-10 my-4 flex items-center justify-center">
              {plate.id === 'drape' && (
                <svg
                  viewBox="0 0 560 280"
                  className="w-full max-w-lg h-auto"
                  aria-label="Kinetic coat drape architectural wireframe illustration"
                >
                  <defs>
                    <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="55%" stopColor="#818cf8" />
                      <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.4" />
                    </linearGradient>
                    <radialGradient id="auraOrb" cx="50%" cy="45%" r="48%">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#0b0d15" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx="280" cy="140" r="130" fill="url(#auraOrb)" />
                  <g stroke="rgba(148,163,184,0.22)" strokeWidth="1" fill="none">
                    <line x1="60" y1="54" x2="500" y2="54" strokeDasharray="4 4" />
                    <line x1="80" y1="126" x2="480" y2="126" strokeDasharray="4 4" />
                    <line x1="100" y1="226" x2="460" y2="226" strokeDasharray="4 4" />
                    <line x1="280" y1="18" x2="280" y2="262" />
                  </g>
                  <path
                    d="M210 54 L250 34 Q280 48 310 34 L350 54 L392 152 L364 162 L346 102 L342 238 Q280 248 218 238 L214 102 L196 162 L168 152 Z"
                    fill="rgba(99,102,241,0.08)"
                    stroke="url(#coatGrad)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M250 34 L280 112 L310 34 M280 112 L280 242"
                    fill="none"
                    stroke="#93c5fd"
                    strokeWidth="1.4"
                    strokeOpacity="0.7"
                  />
                  {[
                    [210, 54],
                    [350, 54],
                    [280, 38],
                    [216, 126],
                    [344, 126],
                    [280, 126],
                    [218, 238],
                    [342, 238],
                  ].map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="4"
                      fill="#0b0d15"
                      stroke="#8aa4ff"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              )}

              {plate.id === 'optical' && (
                <svg
                  viewBox="0 0 560 280"
                  className="w-full max-w-lg h-auto"
                  aria-label="Optical eyewear bridge and temple geometry illustration"
                >
                  <defs>
                    <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.12" />
                    </linearGradient>
                  </defs>
                  <circle cx="195" cy="140" r="88" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
                  <circle cx="365" cy="140" r="88" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
                  <line x1="50" y1="140" x2="510" y2="140" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
                  <line x1="280" y1="30" x2="280" y2="250" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
                  <path
                    d="M112 108 Q195 92 252 114 L252 146 Q244 196 184 196 Q116 196 112 138 Z"
                    fill="url(#lensGrad)"
                    stroke="#93c5fd"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M448 108 Q365 92 308 114 L308 146 Q316 196 376 196 Q444 196 448 138 Z"
                    fill="url(#lensGrad)"
                    stroke="#93c5fd"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M252 114 Q280 100 308 114 M252 128 Q280 120 308 128"
                    fill="none"
                    stroke="#c4b5fd"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M90 122 L112 122 M448 122 L470 122"
                    stroke="#8aa4ff"
                    strokeWidth="2.4"
                  />
                </svg>
              )}

              {plate.id === 'chromatic' && (
                <svg
                  viewBox="0 0 560 280"
                  className="w-full max-w-lg h-auto"
                  aria-label="2026 Chromatic textile gradient study artwork"
                >
                  <defs>
                    <linearGradient id="orbA" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                    <linearGradient id="orbB" x1="0" y1="1" x2="1" y2="0">
                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#312e81" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  <circle cx="215" cy="140" r="84" fill="url(#orbA)" fillOpacity="0.72" />
                  <circle cx="325" cy="140" r="84" fill="url(#orbB)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
                  <circle cx="270" cy="140" r="112" fill="none" stroke="rgba(255,255,255,0.16)" strokeDasharray="5 5" />
                  <path
                    d="M110 220 Q280 65 450 220"
                    fill="none"
                    stroke="rgba(196,181,253,0.75)"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M110 60 Q280 215 450 60"
                    fill="none"
                    stroke="rgba(147,197,253,0.55)"
                    strokeWidth="1.4"
                  />
                </svg>
              )}
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
              {plate.metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                    {metric.label}
                  </p>
                  <p className="font-mono text-sm font-medium text-white tabular-nums mt-0.5">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Linked Live Garment Card */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>Paired Collection Piece</span>
                <span className="font-mono tabular-nums text-[var(--accent)]">
                  ${Number(matchedProduct?.price || 0).toFixed(2)}
                </span>
              </div>

              {matchedProduct && (
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)]">
                  <ProductImage
                    product={matchedProduct}
                    src={matchedProduct.image}
                    alt={matchedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <h3 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                  {matchedProduct?.name}
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {matchedProduct?.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {matchedProduct && onTryOn && (
                <button
                  type="button"
                  onClick={() => onTryOn(matchedProduct)}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-lg atelier-btn-gradient text-xs font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Launch Virtual Try-On</span>
                </button>
              )}
              {matchedProduct && (
                <Link
                  to={`/product/${matchedProduct.id || matchedProduct._id}`}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--line-strong)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Inspect Piece</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
