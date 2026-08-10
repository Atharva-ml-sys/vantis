export default function Home() {
  return (
    <main className="min-h-screen bg-vantis-black flex flex-col items-center justify-center px-6">
      {/* Wordmark */}
      <div className="text-center">
        <p className="font-body text-vantis-red text-sm tracking-[0.3em] mb-6 uppercase">
          Project 06
        </p>

        <h1 className="font-display font-bold text-vantis-white text-7xl md:text-9xl tracking-tight leading-none">
          VANTIS
        </h1>

        <div className="flex items-center justify-center gap-4 mt-6">
          <span className="h-px w-12 bg-vantis-faint" />
          <p className="font-body text-vantis-light-grey text-lg tracking-wide">
            Explore the Force
          </p>
          <span className="h-px w-12 bg-vantis-faint" />
        </div>
      </div>

      {/* Palette check strip */}
      <div className="flex gap-3 mt-20">
        <ColorChip name="black" className="bg-vantis-black border border-vantis-faint" />
        <ColorChip name="dark" className="bg-vantis-dark" />
        <ColorChip name="red" className="bg-vantis-red" />
        <ColorChip name="grey" className="bg-vantis-grey" />
        <ColorChip name="white" className="bg-vantis-white" />
      </div>

      {/* Font check */}
      <div className="mt-16 text-center space-y-2">
        <p className="font-display text-vantis-white text-2xl">
          Space Grotesk — Display / Headlines
        </p>
        <p className="font-body text-vantis-grey text-base">
          Inter — Body / UI text · The quick brown fox jumps over the lazy dog
        </p>
      </div>

      {/* Status */}
      <p className="font-body text-vantis-grey text-xs tracking-widest mt-20 uppercase">
        Phase 0 · Foundation Ready
      </p>
    </main>
  );
}

function ColorChip({ name, className }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-16 h-16 rounded-md ${className}`} />
      <span className="font-body text-vantis-grey text-xs">{name}</span>
    </div>
  );
}