"use client";

import { motion } from "framer-motion";
import SpecCounters from "@/components/SpecCounters";

// Static, on-brand fallback for small screens / no-WebGL devices — same
// copy, specs and dossier trigger as the full experience, but no Canvas, no
// Lenis, no GSAP ScrollTrigger, no glb downloads. Just normal document
// scroll with lightweight whileInView fades.
function MobileSection({ section }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="px-6 py-16 border-t border-vantis-faint"
    >
      <p className="font-body text-vantis-red text-xs tracking-[0.3em] uppercase mb-4">
        {section.label}
      </p>
      <h2 className="font-display font-bold text-vantis-white text-4xl leading-[0.95] tracking-tighter mb-4 whitespace-pre-line">
        {section.title}
      </h2>
      <p className="font-body text-vantis-light-grey text-sm leading-relaxed max-w-md">
        {section.desc}
      </p>
    </motion.section>
  );
}

export default function MobileJetView({ jet, onOpenPanel }) {
  const [hero, ...rest] = jet.sections;

  return (
    <div className="relative w-full bg-vantis-black pb-28">
      <div className="relative px-6 pt-32 pb-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle at 30% 20%, var(--vantis-red), transparent 60%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative"
        >
          <p className="font-body text-vantis-red text-xs tracking-[0.35em] uppercase mb-4">
            {jet.tagline}
          </p>
          <h1 className="font-display font-bold text-vantis-white text-5xl leading-[0.9] tracking-tighter mb-6 whitespace-pre-line">
            {hero.title}
          </h1>
          <p className="font-body text-vantis-light-grey text-base leading-relaxed max-w-md mb-4">
            {hero.desc}
          </p>
          <p className="font-body text-vantis-grey text-xs tracking-wide">{jet.manufacturer}</p>
        </motion.div>
      </div>

      {rest.map((section) => (
        <MobileSection key={section.id} section={section} />
      ))}

      <div className="relative z-10 bg-vantis-black border-t border-vantis-faint">
        <SpecCounters specs={jet.specs} sectionNumber={jet.sections.length} onOpenPanel={onOpenPanel} />
      </div>
    </div>
  );
}
