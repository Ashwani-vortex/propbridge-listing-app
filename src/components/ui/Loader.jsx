import React from 'react';

/**
 * Unified Loader component — single spinner style used everywhere in the app.
 *
 * Variants:
 *   - "inline"     : small spinner beside text, no extra padding  (buttons, form fields)
 *   - "section"    : centered in a content area with generous padding  (page sections, tables)
 *   - "page"       : centered with min-height covers the visible page area
 *   - "fullscreen" : fixed overlay, covers the entire screen
 *
 * Sizes: "xs" | "sm" | "md" | "lg"
 */

const SIZE = {
  xs: { ring: 'w-3 h-3 border-2', gap: 'gap-1.5', text: 'text-[10px]' },
  sm: { ring: 'w-5 h-5 border-2', gap: 'gap-2',   text: 'text-[11px]' },
  md: { ring: 'w-8 h-8 border-[3px]', gap: 'gap-3', text: 'text-[12px]' },
  lg: { ring: 'w-12 h-12 border-4', gap: 'gap-4',  text: 'text-[13px]' },
};

export default function Loader({
  variant = 'section',  // 'inline' | 'section' | 'page' | 'fullscreen'
  size    = 'md',
  text    = '',
  className = '',
}) {
  const s = SIZE[size] || SIZE.md;

  // ── Spinner ─────────────────────────────────────────────────────────────────
  const Spinner = () => (
    <div
      className={`${s.ring} rounded-full border-[#ccab59]/20 border-t-[#ccab59] animate-spin flex-shrink-0`}
      aria-hidden="true"
    />
  );

  // ── Inline ──────────────────────────────────────────────────────────────────
  if (variant === 'inline') {
    return (
      <span className={`inline-flex items-center ${s.gap} ${className}`}>
        <Spinner />
        {text && (
          <span className={`${s.text} font-semibold text-slate-400 dark:text-slate-500`}>
            {text}
          </span>
        )}
      </span>
    );
  }

  // ── Fullscreen overlay ───────────────────────────────────────────────────────
  if (variant === 'fullscreen') {
    return (
      <div className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f8f9fa] dark:bg-[#0a0d18] ${className}`}>
        {/* Ambient glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl -mr-64 -mt-64 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#ccab59]/5 rounded-full blur-3xl -ml-64 -mb-64 pointer-events-none" />

        <div className="relative flex flex-col items-center gap-6">
          {/* Logo badge */}
          <div className="w-14 h-14 bg-[#ccab59] rounded-2xl flex items-center justify-center shadow-2xl shadow-[#ccab59]/30">
            <span className="text-white font-serif font-black text-2xl italic select-none">V</span>
          </div>

          {/* Large spinner */}
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#ccab59] animate-spin" />
          </div>

          {text && (
            <p className="text-slate-400 dark:text-slate-500 text-[11px] font-bold tracking-widest uppercase">
              {text}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ── Section (default) & Page ─────────────────────────────────────────────────
  const wrapCls =
    variant === 'page'
      ? `flex flex-col items-center justify-center min-h-[60vh] w-full ${className}`
      : `flex flex-col items-center justify-center py-20 w-full ${className}`;

  return (
    <div className={wrapCls} role="status" aria-live="polite">
      <Spinner />
      {text && (
        <p className={`mt-4 ${s.text} font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest`}>
          {text}
        </p>
      )}
    </div>
  );
}
