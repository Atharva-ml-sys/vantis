// Decides whether to show the full WebGL scroll experience or the static
// mobile fallback. Small screens get the fallback outright (a heavy R3F
// scene dragging Lenis + GSAP ScrollTrigger over it is a poor fit for phone
// viewports regardless of GPU); anything without WebGL gets it too.
const BREAKPOINT = 768;

export function shouldUseFallback() {
  if (typeof window === "undefined") return false;

  if (window.innerWidth < BREAKPOINT) return true;

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return true;
  } catch {
    return true;
  }

  return false;
}
