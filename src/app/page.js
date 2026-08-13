"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import EnterScreen from "@/components/EnterScreen";
import BrandMark from "@/components/BrandMark";
import IntroVideo from "@/components/IntroVideo";
import FleetSelect from "@/components/FleetSelect";
import ScrollSections from "@/components/ScrollSections";
import SmoothScroll from "@/components/SmoothScroll";
import SpecCounters from "@/components/SpecCounters";
import DetailPanel from "@/components/DetailPanel";
import MetaBar from "@/components/MetaBar";
import MobileJetView from "@/components/MobileJetView";
import MuteToggle from "@/components/MuteToggle";
import { JETS, getJet } from "@/data/jets";
import { setSceneActive, unlockAudio } from "@/lib/audio";
import { shouldUseFallback } from "@/lib/device";

// The 3D scene (three.js + R3F + drei + GSAP) is the single heaviest chunk
// in the app. Splitting it out with next/dynamic means it's never part of
// the bundle the enter/video/fleet screens have to download — it's only
// fetched once a jet is actually picked (see handleSelectJet's own import()
// below, which kicks that fetch off early). ssr:false also sidesteps
// WebGL/Canvas APIs that don't exist server-side.
const HeroScene = dynamic(() => import("@/components/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex items-center justify-center bg-vantis-black">
      <p className="font-body text-vantis-grey text-xs tracking-[0.3em] uppercase">Loading Aircraft…</p>
    </div>
  ),
});

export default function Home() {
  const [stage, setStage] = useState("enter");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedJetId, setSelectedJetId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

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

  // Small screens (or no WebGL) get the static MobileJetView instead of the
  // full 3D scroll experience — checked once on mount and again on resize/
  // orientation change (e.g. a tablet rotated into a wider layout).
  useEffect(() => {
    const check = () => setIsMobile(shouldUseFallback());
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const jet = selectedJetId ? getJet(selectedJetId) : null;

  function handleSelectJet(id) {
    setPanelOpen(false);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
    // Only the full 3D path needs these models — the mobile fallback never
    // mounts HeroScene, so skip spending bandwidth on ~10-20MB of glb it'll
    // never use. Firing the import here (during the black transition, not
    // waiting for the "hero" stage) also starts fetching the HeroScene
    // chunk itself early, so by the time it mounts it's already cached.
    if (!shouldUseFallback()) {
      const nextJet = getJet(id);
      import("@/components/HeroScene").then((mod) => mod.preloadJetModels(nextJet));
    }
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
      {/* On mobile, DetailPanel goes full-width and would otherwise sit
          right under this fixed logo — hide it while that panel's open.
          Desktop's panel is a fixed 560px right column, so this never
          triggers there (no behavior change on desktop). */}
      {(stage === "fleet" || stage === "hero") && !(isMobile && panelOpen) && (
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

      {/* Hero experience — mounts once we reach hero stage. Keyed by jet id
          so switching jets forces a full clean remount (fresh Lenis
          instance, fresh R3F rig, fresh ScrollTrigger) instead of leaking
          state from the previous jet. Small screens / no-WebGL devices get
          the static MobileJetView instead of the full 3D scroll rig. */}
      {stage === "hero" && jet && (
        <motion.div
          key={jet.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          {isMobile ? (
            <>
              <MobileJetView jet={jet} onOpenPanel={() => setPanelOpen(true)} />
              <MetaBar
                manufacturer={jet.manufacturer}
                onBackToFleet={handleBackToFleet}
                onRestart={handleRestart}
                hint="Static View"
              />
            </>
          ) : (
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

              <MetaBar manufacturer={jet.manufacturer} onBackToFleet={handleBackToFleet} onRestart={handleRestart} />
            </SmoothScroll>
          )}

          {/* Full dossier side panel — shared by both the 3D and static paths */}
          <DetailPanel open={panelOpen} onClose={() => setPanelOpen(false)} dossier={jet.dossier} />
        </motion.div>
      )}
    </main>
  );
}
