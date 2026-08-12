"use client";

import { motion } from "framer-motion";

export default function FleetSelect({ jets, onSelect }) {
  return (
    <div className="min-h-screen w-full bg-vantis-black flex flex-col justify-center px-8 md:px-16 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mb-14 md:mb-20"
      >
        <p className="font-body text-vantis-red text-xs md:text-sm tracking-[0.35em] uppercase mb-4">
          Select Aircraft
        </p>
        <h1 className="font-display font-bold text-vantis-white text-5xl md:text-7xl leading-[0.9] tracking-tighter">
          The Fleet
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl">
        {jets.map((jet, i) => (
          <motion.button
            key={jet.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: "easeOut" }}
            onClick={() => onSelect(jet.id)}
            className="group relative text-left border border-vantis-faint hover:border-vantis-red bg-vantis-dark/40 px-8 py-10 md:px-10 md:py-12 overflow-hidden transition-colors duration-300 cursor-pointer"
          >
            <span className="absolute inset-0 bg-vantis-red/0 group-hover:bg-vantis-red/5 transition-colors duration-300 pointer-events-none" />

            <p className="relative font-body text-vantis-grey text-xs tracking-[0.3em] uppercase mb-6 group-hover:text-vantis-red transition-colors">
              {jet.tagline}
            </p>
            <h2 className="relative font-display font-bold text-vantis-white text-4xl md:text-5xl tracking-tighter mb-5">
              {jet.shortName}
            </h2>
            <p className="relative font-body text-vantis-light-grey text-sm leading-relaxed mb-10 max-w-sm">
              {jet.fleetDesc}
            </p>

            <div className="relative flex items-center justify-between">
              <span className="font-body text-vantis-grey text-xs tracking-wide">
                {jet.manufacturer}
              </span>
              <span className="flex items-center gap-2 font-body text-vantis-white text-xs tracking-[0.2em] uppercase group-hover:text-vantis-red transition-colors">
                Explore
                <svg
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
