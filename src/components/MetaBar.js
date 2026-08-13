"use client";

// Persistent bottom meta-bar — shared by the full 3D hero experience and the
// static mobile fallback so "Scroll to Explore" / Fleet / Restart behave and
// look identical regardless of which one is mounted.
export default function MetaBar({ manufacturer, onBackToFleet, onRestart, hint = "Scroll to Explore" }) {
  return (
    <div className="fixed bottom-0 left-0 w-full z-20 border-t border-vantis-faint bg-vantis-black/40 backdrop-blur-sm">
      <div className="flex items-center justify-between px-8 md:px-16 py-5">
        <div className="flex items-center gap-3">
          <span className="w-4 h-px bg-vantis-red animate-pulse" />
          <span className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase">
            {hint}
          </span>
        </div>
        <p className="hidden md:block font-body text-vantis-light-grey text-sm tracking-wide">
          {manufacturer}
        </p>
        <div className="flex items-center gap-5">
          <button
            onClick={onBackToFleet}
            className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
          >
            ← Fleet
          </button>
          <button
            onClick={onRestart}
            className="hidden md:block font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
          >
            ↺ Restart
          </button>
        </div>
      </div>
    </div>
  );
}
