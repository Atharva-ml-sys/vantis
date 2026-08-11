"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";

const SPECS = [
  { label: "Max Speed", value: 2.25, suffix: " Mach", decimals: 2 },
  { label: "Total Thrust", value: 70000, suffix: " lb", decimals: 0, prefix: "" },
  { label: "Service Ceiling", value: 65000, suffix: " ft", decimals: 0 },
  { label: "Supercruise", value: 1.8, suffix: " Mach", decimals: 1 },
  { label: "Rate of Climb", value: 62000, suffix: " ft/min", decimals: 0 },
];

function useCountUp(target, decimals, duration = 2000, start) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    let startTime = null;
    let frame;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out for a premium deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, start]);

  return value.toFixed(decimals);
}

function SpecItem({ spec, index, inView }) {
  const display = useCountUp(spec.value, spec.decimals, 2000, inView);
  // Add thousands separators
  const formatted = Number(display).toLocaleString("en-US", {
    minimumFractionDigits: spec.decimals,
    maximumFractionDigits: spec.decimals,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.12, duration: 0.6 }}
      className="border-t border-vantis-faint py-6"
    >
      <p className="font-body text-vantis-grey text-xs tracking-[0.25em] uppercase mb-2">
        {spec.label}
      </p>
      <p className="font-display font-bold text-vantis-white text-4xl md:text-5xl tracking-tight">
        {formatted}
        <span className="text-vantis-red text-2xl md:text-3xl">{spec.suffix}</span>
      </p>
    </motion.div>
  );
}

export default function SpecCounters({ onOpenPanel }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="h-screen w-full flex items-center px-8 md:px-16"
    >
      <div className="w-full max-w-2xl">
        <p className="font-body text-vantis-red text-xs md:text-sm tracking-[0.35em] uppercase mb-4">
          06 — Performance
        </p>
        <h2 className="font-display font-bold text-vantis-white text-5xl md:text-7xl leading-[0.9] tracking-tighter mb-10">
          By the
          <br />
          Numbers
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
          {SPECS.map((spec, i) => (
            <SpecItem key={spec.label} spec={spec} index={i} inView={inView} />
          ))}
        </div>
        {/* CTA to open full dossier */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7, duration: 0.6 }}
          onClick={onOpenPanel}
          className="group mt-12 flex items-center gap-3 bg-vantis-red px-8 py-4 overflow-hidden relative cursor-pointer"
        >
          <span className="absolute inset-0 bg-vantis-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          <span className="relative z-10 font-body font-semibold text-vantis-white group-hover:text-vantis-black text-sm tracking-[0.2em] uppercase transition-colors duration-300">
            View Full Dossier
          </span>
          <svg className="relative z-10 w-4 h-4 text-vantis-white group-hover:text-vantis-black transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>
    </section>
  );
}