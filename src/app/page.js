"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EnterScreen from "@/components/EnterScreen";
import IntroVideo from "@/components/IntroVideo";
import HeroScene from "@/components/HeroScene";
import ScrollSections from "@/components/ScrollSections";
import SmoothScroll from "@/components/SmoothScroll";
import SpecCounters from "@/components/SpecCounters";
import DetailPanel from "@/components/DetailPanel";
import EngineTest from "@/components/EngineTest";

export default function Home() {
  const [stage, setStage] = useState("enter");
  const [panelOpen, setPanelOpen] = useState(false);

  // TEMP: engine quality test — set to false to restore normal site
  const SHOW_ENGINE_TEST = false;

  useEffect(() => {
    if (stage === "transition") {
      const timer = setTimeout(() => setStage("hero"), 700);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  if (SHOW_ENGINE_TEST) {
    return <EngineTest />;
  }

  return (
    <main className="relative w-full bg-vantis-black">
      <AnimatePresence mode="wait">
        {stage === "enter" && (
          <div key="enter" className="fixed inset-0 z-50">
            <EnterScreen onLaunch={() => setStage("video")} />
          </div>
        )}

        {stage === "video" && (
          <div key="video" className="fixed inset-0 z-50">
            <IntroVideo onComplete={() => setStage("transition")} />
          </div>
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
      </AnimatePresence>

      {/* Hero + scroll experience — mounts once we reach hero stage */}
      {stage === "hero" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <SmoothScroll>
            {/* Fixed 3D background */}
            <HeroScene />

            {/* Scrollable text sections that drive the camera */}
            <ScrollSections />

            {/* Performance specs — count-up numbers */}
            <div className="relative z-10 bg-vantis-black">
              <SpecCounters onOpenPanel={() => setPanelOpen(true)} />
            </div>

            {/* Persistent meta-bar */}
            <div className="fixed bottom-0 left-0 w-full z-20 border-t border-vantis-faint bg-vantis-black/40 backdrop-blur-sm">
              <div className="flex items-center justify-between px-8 md:px-16 py-5">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-px bg-vantis-red animate-pulse" />
                  <span className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase">
                    Scroll to Explore
                  </span>
                </div>
                <p className="hidden md:block font-body text-vantis-light-grey text-sm tracking-wide">
                  Lockheed Martin · USAF
                </p>
                <button
                  onClick={() => setStage("enter")}
                  className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
                >
                  ↺ Restart
                </button>
              </div>
            </div>

            {/* Full dossier side panel */}
            <DetailPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
          </SmoothScroll>
        </motion.div>
      )}
    </main>
  );
}