"use client";

import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { subscribe, isMuted, setMuted } from "@/lib/audio";

export default function MuteToggle() {
  const muted = useSyncExternalStore(subscribe, isMuted, isMuted);

  return (
    <button
      onClick={() => setMuted(!muted)}
      aria-label={muted ? "Unmute experience audio" : "Mute experience audio"}
      aria-pressed={!muted}
      className="fixed top-6 right-6 md:top-8 md:right-8 z-[60] w-10 h-10 flex items-center justify-center rounded-full border border-vantis-faint bg-vantis-black/60 backdrop-blur-sm hover:border-vantis-red transition-colors duration-300 cursor-pointer"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="overflow-visible">
        <path
          d="M4 9v6h4l5 5V4L8 9H4z"
          className={`transition-colors duration-300 ${muted ? "fill-vantis-grey" : "fill-vantis-red"}`}
        />
        <AnimatePresence mode="wait">
          {muted ? (
            <motion.g
              key="muted"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <line x1="16" y1="9" x2="21" y2="14" strokeWidth="1.8" strokeLinecap="round" className="stroke-vantis-grey" />
              <line x1="21" y1="9" x2="16" y2="14" strokeWidth="1.8" strokeLinecap="round" className="stroke-vantis-grey" />
            </motion.g>
          ) : (
            <motion.g
              key="unmuted"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.path
                d="M16 8.5a4 4 0 0 1 0 7"
                stroke="#ee2c3c"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.path
                d="M18.5 6a7.5 7.5 0 0 1 0 12"
                stroke="#ee2c3c"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                animate={{ opacity: [0.25, 0.75, 0.25] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
              />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </button>
  );
}
