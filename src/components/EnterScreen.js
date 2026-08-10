"use client";

import { motion } from "framer-motion";

export default function EnterScreen({ onLaunch }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-vantis-black"
    >
      {/* Faint grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--vantis-white) 1px, transparent 1px), linear-gradient(90deg, var(--vantis-white) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Center content */}
      <div className="relative flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-body text-vantis-red text-xs md:text-sm tracking-[0.4em] mb-8 uppercase"
        >
          Project 06 — Airforce
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="font-display font-bold text-vantis-white text-7xl md:text-9xl tracking-tighter leading-none"
        >
          VANTIS
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="flex items-center gap-4 mt-6 mb-16"
        >
          <span className="h-px w-10 bg-vantis-faint" />
          <p className="font-body text-vantis-light-grey text-base md:text-lg tracking-wide">
            Explore the Force
          </p>
          <span className="h-px w-10 bg-vantis-faint" />
        </motion.div>

        {/* Launch button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          onClick={onLaunch}
          className="group relative flex items-center gap-3 bg-vantis-red px-8 py-4 overflow-hidden cursor-pointer"
        >
          {/* Hover fill */}
          <span className="absolute inset-0 bg-vantis-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />

          <svg
            className="relative z-10 w-4 h-4 text-vantis-white group-hover:text-vantis-black transition-colors duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          <span className="relative z-10 font-body font-semibold text-vantis-white group-hover:text-vantis-black text-sm tracking-[0.2em] uppercase transition-colors duration-300">
            Launch Experience
          </span>
        </motion.button>
      </div>

      {/* Bottom hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="absolute bottom-10 font-body text-vantis-grey text-xs tracking-[0.3em] uppercase"
      >
        Sound on · Best experienced with headphones
      </motion.p>
    </motion.div>
  );
}