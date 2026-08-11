"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TABS = [
  {
    id: "overview",
    label: "Overview",
    heading: "Air Dominance, Defined",
    body: "The Lockheed Martin F-22 Raptor is a fifth-generation stealth air-superiority fighter. Combining all-aspect stealth, supercruise, thrust-vectoring agility, and sensor fusion, it can see first, shoot first, and leave before it is ever detected — an undefeated benchmark since entering service in 2005.",
    facts: [
      ["First Flight", "1997"],
      ["Entered Service", "2005"],
      ["Crew", "1 (single seat)"],
      ["Length", "62 ft"],
    ],
  },
  {
    id: "armament",
    label: "Armament",
    heading: "Silent, Then Lethal",
    body: "All primary weapons ride in internal bays to preserve the Raptor's stealth profile — no external stores to betray it on radar. Bay doors open only for the split second it takes to fire.",
    facts: [
      ["Internal Gun", "M61A2 20mm (480 rds)"],
      ["Air-to-Air", "6× AIM-120 AMRAAM"],
      ["Short-Range", "2× AIM-9 Sidewinder"],
      ["Strike Option", "2× GBU-32 JDAM"],
    ],
  },
  {
    id: "systems",
    label: "Systems",
    heading: "The Sensor Advantage",
    body: "The AN/APG-77 AESA radar detects, tracks, and engages multiple targets at long range with a low probability of intercept. Fused avionics present the pilot with one clear tactical picture, enabling first-look, first-kill engagements.",
    facts: [
      ["Radar", "AN/APG-77 AESA"],
      ["Engines", "2× P&W F119-PW-100"],
      ["Thrust (each)", "35,000 lb"],
      ["Thrust Vectoring", "±20° pitch"],
    ],
  },
];

export default function DetailPanel({ open, onClose }) {
  const [activeTab, setActiveTab] = useState("overview");
  const tab = TABS.find((t) => t.id === activeTab);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 z-50 h-full w-full md:w-[560px] bg-vantis-black border-l border-vantis-faint overflow-y-auto"
          >
            <div className="p-8 md:p-12">
              {/* Close */}
              <button
                onClick={onClose}
                className="group flex items-center gap-2 mb-10 cursor-pointer"
              >
                <svg className="w-5 h-5 text-vantis-white group-hover:text-vantis-red transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="font-body text-vantis-grey text-xs tracking-[0.25em] uppercase group-hover:text-vantis-red transition-colors">
                  Close
                </span>
              </button>

              {/* Title */}
              <p className="font-body text-vantis-red text-xs tracking-[0.3em] uppercase mb-3">
                F-22 Raptor · Full Dossier
              </p>
              <h2 className="font-display font-bold text-vantis-white text-4xl md:text-5xl tracking-tight mb-10">
                Specifications
              </h2>

              {/* Tabs */}
              <div className="flex gap-6 border-b border-vantis-faint mb-8">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`font-body text-sm tracking-wide pb-3 -mb-px border-b-2 transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? "text-vantis-white border-vantis-red"
                        : "text-vantis-grey border-transparent hover:text-vantis-light-grey"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="font-display font-semibold text-vantis-white text-2xl mb-4">
                    {tab.heading}
                  </h3>
                  <p className="font-body text-vantis-light-grey text-base leading-relaxed mb-8">
                    {tab.body}
                  </p>

                  <div className="space-y-0">
                    {tab.facts.map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between items-center border-t border-vantis-faint py-4"
                      >
                        <span className="font-body text-vantis-grey text-sm">{k}</span>
                        <span className="font-display text-vantis-white text-base font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}