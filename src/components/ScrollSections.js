"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const SECTIONS = [
  {
    id: "hero",
    label: "Air Superiority · Fifth Generation",
    title: "F-22\nRAPTOR",
    desc: "The benchmark of air dominance. A fifth-generation stealth fighter that sees first, shoots first, and leaves before it is ever detected.",
    align: "left",
  },
  {
    id: "airframe",
    label: "01 — Airframe & Stealth",
    title: "Invisible\nby Design",
    desc: "Faceted, planform-aligned shaping and radar-absorbent materials give the Raptor an exceptionally low radar cross-section from every angle.",
    align: "left",
  },
  {
    id: "cockpit",
    label: "02 — Cockpit & Avionics",
    title: "Total\nAwareness",
    desc: "A glass cockpit fused with the AN/APG-77 radar detects, tracks, and engages multiple targets at long range — one clear tactical picture.",
    align: "right",
  },
  {
    id: "propulsion",
    label: "03 — Propulsion",
    title: "Supercruise\nPower",
    desc: "Two Pratt & Whitney F119 turbofans in the 35,000-lb-thrust class sustain supersonic flight without afterburner — up to Mach 1.8.",
    align: "left",
  },
  {
    id: "armament",
    label: "04 — Armament",
    title: "Silent,\nThen Lethal",
    desc: "All primary weapons ride in internal bays to preserve the Raptor's stealth profile — six AIM-120 AMRAAM and two AIM-9 Sidewinder, released in the split second it takes to fire.",
    align: "right",
  },
  {
    id: "gear",
    label: "05 — Landing Systems",
    title: "Ground\nto Sky",
    desc: "Retractable tricycle landing gear engineered for high-speed operations, deploying and stowing in seconds.",
    align: "right",
  },
];

function Section({ section }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Fade in as it enters center, fade out as it leaves
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    [0, 1, 1, 0]
  );
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [40, 0, -40]);

  const isRight = section.align === "right";

  return (
    <section
      ref={ref}
      className="h-screen w-full flex items-center px-8 md:px-16"
    >
      <motion.div
        style={{ opacity, y }}
        className={`max-w-xl ${isRight ? "ml-auto text-right" : "mr-auto text-left"}`}
      >
        <p className="font-body text-vantis-red text-xs md:text-sm tracking-[0.35em] uppercase mb-5">
          {section.label}
        </p>
        <h2 className="font-display font-bold text-vantis-white text-6xl md:text-8xl leading-[0.9] tracking-tighter mb-6 whitespace-pre-line">
          {section.title}
        </h2>
        <p className={`font-body text-vantis-light-grey text-base md:text-lg leading-relaxed ${isRight ? "ml-auto" : ""} max-w-md`}>
          {section.desc}
        </p>
      </motion.div>
    </section>
  );
}

export default function ScrollSections() {
  return (
    <div id="scroll-container" className="relative z-10">
      {SECTIONS.map((section) => (
        <Section key={section.id} section={section} />
      ))}
    </div>
  );
}