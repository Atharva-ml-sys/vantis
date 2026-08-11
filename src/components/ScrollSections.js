"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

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

export default function ScrollSections({ sections }) {
  return (
    <div id="scroll-container" className="relative z-10">
      {sections.map((section) => (
        <Section key={section.id} section={section} />
      ))}
    </div>
  );
}