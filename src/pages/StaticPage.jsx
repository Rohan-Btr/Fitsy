import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function StaticPage({ title, body }) {
  return (
    <div className="bg-[var(--bg)] text-[var(--ink)] py-16 md:py-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Atelier
        </Link>

        <article className="bg-[var(--bg-elevated)] border border-[var(--line)] p-8 md:p-12 space-y-6">
          <div className="border-b border-[var(--line)] pb-6 space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
              Studio Policy
            </span>
            <h1 className="font-editorial text-4xl md:text-5xl font-normal tracking-tight text-[var(--ink)]">
              {title}
            </h1>
          </div>
          <p className="text-base leading-relaxed text-[var(--ink-muted)]">{body}</p>
        </article>
      </div>
    </div>
  );
}
