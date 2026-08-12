"use client";

import { motion } from "framer-motion";

export default function FleetSelect({ jets, onSelect }) {
  return (
    <div className="min-h-screen w-full bg-vantis-black flex flex-col justify-center px-8 md:px-16 lg:px-20 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mb-14 md:mb-16"
      >
        <p className="font-body text-vantis-red text-xs md:text-sm tracking-[0.35em] uppercase mb-4">
          Select Aircraft
        </p>
        <h1 className="font-display font-bold text-vantis-white text-5xl md:text-7xl leading-[0.9] tracking-tighter">
          The Fleet
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full">
        {jets.map((jet, i) => (
          <motion.button
            key={jet.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: "easeOut" }}
            onClick={() => onSelect(jet.id)}
            className="group relative flex flex-col text-left border border-vantis-faint hover:border-vantis-red bg-vantis-dark/40 px-8 py-10 md:px-9 md:py-12 lg:px-10 lg:py-14 overflow-hidden transition-all duration-300 cursor-pointer hover:-translate-y-1"
          >
            <span className="absolute inset-0 bg-vantis-red/0 group-hover:bg-vantis-red/5 transition-colors duration-300 pointer-events-none" />

            <p className="relative font-body text-vantis-red text-[11px] tracking-[0.3em] uppercase mb-7">
              {jet.tagline}
            </p>
            <h2 className="relative font-display font-bold text-vantis-white text-4xl md:text-5xl tracking-tighter leading-[0.95] mb-5">
              {jet.shortName}
            </h2>
            <p className="relative font-body text-vantis-light-grey text-sm leading-relaxed mb-8 line-clamp-2">
              {jet.fleetDesc}
            </p>
            <p className="relative font-body text-vantis-grey text-xs tracking-wide mb-auto pb-10">
              {jet.manufacturer}
            </p>

            <div className="relative flex items-center justify-between pt-6 border-t border-vantis-faint group-hover:border-vantis-red/40 transition-colors duration-300">
              <span className="font-body text-vantis-white text-xs tracking-[0.2em] uppercase group-hover:text-vantis-red transition-colors">
                Explore
              </span>
              <svg
                className="w-4 h-4 text-vantis-white group-hover:text-vantis-red transition-all duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
