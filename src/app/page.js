"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EnterScreen from "@/components/EnterScreen";
import IntroVideo from "@/components/IntroVideo";

export default function Home() {
  // stage: "enter" | "video" | "transition" | "hero"
  const [stage, setStage] = useState("enter");

  // When we hit "transition", hold black briefly, then reveal hero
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

        {/* Black hold — cinematic scene change */}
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
            className="fixed inset-0 flex flex-col items-center justify-center bg-vantis-black"
          >
            {/* Temporary hero placeholder — real 3D hero comes in Phase 2 */}
            <p className="font-body text-vantis-red text-sm tracking-[0.3em] mb-6 uppercase">
              Stage: Hero
            </p>
            <h2 className="font-display font-bold text-vantis-white text-6xl md:text-8xl tracking-tight">
              VANTIS
            </h2>
            <p className="font-body text-vantis-grey text-base mt-6">
              Hero jet loads here in Phase 2
            </p>
            <button
              onClick={() => setStage("enter")}
              className="mt-12 font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
            >
              ↺ Restart experience
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}