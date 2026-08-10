"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EnterScreen from "@/components/EnterScreen";
import IntroVideo from "@/components/IntroVideo";
import HeroScene from "@/components/HeroScene";

export default function Home() {
  // stage: "enter" | "video" | "transition" | "hero"
  const [stage, setStage] = useState("enter");

  useEffect(() => {
    if (stage === "transition") {
      const timer = setTimeout(() => setStage("hero"), 700);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-vantis-black">
      <AnimatePresence mode="wait">
        {stage === "enter" && (
          <EnterScreen key="enter" onLaunch={() => setStage("video")} />
        )}

        {stage === "video" && (
          <IntroVideo key="video" onComplete={() => setStage("transition")} />
        )}

        {stage === "transition" && (
          <motion.div
            key="transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 bg-black"
          />
        )}

        {stage === "hero" && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="fixed inset-0 bg-vantis-black"
          >
            {/* Layer 1: 3D Jet */}
            <HeroScene />

            {/* Layer 2: Overlay text */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-center px-8 md:px-16">
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="font-body text-vantis-red text-xs md:text-sm tracking-[0.4em] uppercase mb-4"
              >
                Air Superiority · Fifth Generation
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 1 }}
                className="font-display font-bold text-vantis-white text-6xl md:text-8xl lg:text-9xl leading-[0.9] tracking-tighter"
              >
                F-22
                <br />
                <span className="text-vantis-white/90">RAPTOR</span>
              </motion.h1>
            </div>

            {/* Layer 3: Bottom meta-bar */}
            <div className="absolute bottom-0 left-0 w-full border-t border-vantis-faint bg-vantis-black/40 backdrop-blur-sm">
              <div className="flex items-center justify-between px-8 md:px-16 py-5">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.8 }}
                  className="flex items-center gap-3"
                >
                  <span className="flex flex-col gap-1">
                    <span className="w-4 h-px bg-vantis-red animate-pulse" />
                  </span>
                  <span className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase">
                    Scroll to Explore
                  </span>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3, duration: 0.8 }}
                  className="hidden md:block font-body text-vantis-light-grey text-sm tracking-wide"
                >
                  Lockheed Martin · USAF
                </motion.p>

                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.4, duration: 0.8 }}
                  onClick={() => setStage("enter")}
                  className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
                >
                  ↺ Restart
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}