"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EnterScreen from "@/components/EnterScreen";
import BrandMark from "@/components/BrandMark";
import IntroVideo from "@/components/IntroVideo";
import FleetSelect from "@/components/FleetSelect";
import HeroScene from "@/components/HeroScene";
import ScrollSections from "@/components/ScrollSections";
import SmoothScroll from "@/components/SmoothScroll";
import SpecCounters from "@/components/SpecCounters";
import DetailPanel from "@/components/DetailPanel";
import EngineTest from "@/components/EngineTest";
import MuteToggle from "@/components/MuteToggle";
import { JETS, getJet } from "@/data/jets";
import { setSceneActive, unlockAudio } from "@/lib/audio";

export default function Home() {
  const [stage, setStage] = useState("enter");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedJetId, setSelectedJetId] = useState(null);

  // TEMP: engine quality test — set to false to restore normal site
  const SHOW_ENGINE_TEST = false;

  useEffect(() => {
    if (stage === "transition") {
      const timer = setTimeout(() => setStage(selectedJetId ? "hero" : "fleet"), 700);
      return () => clearTimeout(timer);
    }
  }, [stage, selectedJetId]);

  // Ambient + swap sounds are only ever audible during the jet hero/scroll
  // experience — never on the enter screen, intro video (its own audio),
  // or fleet select.
  useEffect(() => {
    setSceneActive(stage === "hero");
  }, [stage]);

  if (SHOW_ENGINE_TEST) {
    return <EngineTest />;
  }

  const jet = selectedJetId ? getJet(selectedJetId) : null;

  function handleSelectJet(id) {
    setPanelOpen(false);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
    setSelectedJetId(id);
    setStage("transition");
  }

  function handleBackToFleet() {
    setPanelOpen(false);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
    setSelectedJetId(null);
    setStage("fleet");
  }

  function handleRestart() {
    setPanelOpen(false);
    setSelectedJetId(null);
    setStage("enter");
  }

  return (
    <main className="relative w-full bg-vantis-black">
      <MuteToggle />
      {(stage === "fleet" || stage === "hero") && (
        <BrandMark onClick={handleBackToFleet} />
      )}

      <AnimatePresence mode="wait">
        {stage === "enter" && (
          <div key="enter" className="fixed inset-0 z-50">
            <EnterScreen
              onLaunch={() => {
                // Launching is the very first guaranteed user gesture in the
                // app — unlock playback now so later unmuting never fights
                // the browser's autoplay policy.
                unlockAudio();
                setStage("video");
              }}
            />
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

      {/* Fleet selector — pick a jet to enter its scroll experience */}
      {stage === "fleet" && (
        <motion.div
          key="fleet"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <FleetSelect jets={JETS} onSelect={handleSelectJet} />
        </motion.div>
      )}

      {/* Hero + scroll experience — mounts once we reach hero stage. Keyed
          by jet id so switching jets forces a full clean remount (fresh
          Lenis instance, fresh R3F rig, fresh ScrollTrigger) instead of
          leaking state from the previous jet. */}
      {stage === "hero" && jet && (
        <motion.div
          key={jet.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <SmoothScroll>
            {/* Fixed 3D background */}
            <HeroScene jet={jet} />

            {/* Scrollable text sections that drive the camera */}
            <ScrollSections sections={jet.sections} />

            {/* Performance specs — count-up numbers */}
            <div className="relative z-10 bg-vantis-black">
              <SpecCounters
                specs={jet.specs}
                sectionNumber={jet.sections.length}
                onOpenPanel={() => setPanelOpen(true)}
              />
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
                  {jet.manufacturer}
                </p>
                <div className="flex items-center gap-5">
                  <button
                    onClick={handleBackToFleet}
                    className="font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
                  >
                    ← Fleet
                  </button>
                  <button
                    onClick={handleRestart}
                    className="hidden md:block font-body text-vantis-grey text-xs tracking-[0.2em] uppercase hover:text-vantis-red transition-colors"
                  >
                    ↺ Restart
                  </button>
                </div>
              </div>
            </div>

            {/* Full dossier side panel */}
            <DetailPanel open={panelOpen} onClose={() => setPanelOpen(false)} dossier={jet.dossier} />
          </SmoothScroll>
        </motion.div>
      )}
    </main>
  );
}
