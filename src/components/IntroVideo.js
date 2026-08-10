"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function IntroVideo({ onComplete }) {
  const videoRef = useRef(null);
  const [showSkip, setShowSkip] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // User already interacted (clicked Launch), so sound is allowed
      video.muted = false;
      video.play().catch(() => {
        // If autoplay-with-sound is blocked, fall back to muted
        video.muted = true;
        video.play();
      });
    }

    // Show skip button after a short delay
    const timer = setTimeout(() => setShowSkip(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      {/* Letterbox bars */}
      <div className="absolute top-0 left-0 w-full h-[10vh] bg-black z-20" />
      <div className="absolute bottom-0 left-0 w-full h-[10vh] bg-black z-20" />

      {/* Video */}
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        src="/videos/intro.mp4"
        playsInline
        onEnded={onComplete}
      />

      {/* Skip button */}
      {showSkip && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          onClick={onComplete}
          className="group absolute bottom-[12vh] right-8 z-30 flex items-center gap-2 cursor-pointer"
        >
          <span className="font-body text-vantis-white text-sm tracking-[0.3em] uppercase group-hover:text-vantis-red transition-colors duration-300">
            Skip
          </span>
          <svg
            className="w-4 h-4 text-vantis-red"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      )}
    </motion.div>
  );
}