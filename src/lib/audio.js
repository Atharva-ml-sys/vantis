// Global audio manager — a plain-JS singleton (not a hook/component) so it
// can be driven by a simple rAF loop independent of React's render cycle,
// mirroring HeroScene's own module-level mutable state. `muted` lives only
// here, so it naturally persists across jet switches (HeroScene remounts
// entirely on jet change) without any extra plumbing.

import { getSwapFactor } from "@/components/HeroScene";

const AMBIENT_VOLUME = 0.16; // quiet bed, not the focus
const ENGINE_VOLUME = 0.55;
const MISSILE_VOLUME = 0.5;
const LERP_SPEED = 0.08; // per animation frame — matches HeroScene's own damping feel

const state = {
  muted: true, // start muted — browsers block autoplay, and this is the requested default
  sceneActive: false, // true only while stage === "hero" (ambient/swap sounds are hero-only)
  unlocked: false,
  rafId: null,
  listeners: new Set(),
};

let tracks = null; // { ambient, engine, missile } -> { audio, baseVolume, current } — client-only

function createTrack(src, baseVolume) {
  const audio = new Audio(src);
  audio.loop = true;
  audio.volume = 0;
  audio.preload = "auto";
  return { audio, baseVolume, current: 0 };
}

function ensureTracks() {
  if (tracks || typeof window === "undefined") return;
  tracks = {
    ambient: createTrack("/sounds/ambient.mp3", AMBIENT_VOLUME),
    engine: createTrack("/sounds/engine.mp3", ENGINE_VOLUME),
    missile: createTrack("/sounds/missile.mp3", MISSILE_VOLUME),
  };
}

// 0..1 target for a track before its own baseVolume is applied — muted or
// off-scene collapses everything to 0 regardless of live swap state.
function targetFor(id) {
  if (state.muted || !state.sceneActive) return 0;
  if (id === "ambient") return 1;
  if (id === "engine") return getSwapFactor("engine");
  // F-22 uses swap id "missile", Rafale uses "meteor" for the same sound.
  if (id === "missile") return Math.max(getSwapFactor("missile"), getSwapFactor("meteor"));
  return 0;
}

function tick() {
  if (tracks) {
    for (const id of Object.keys(tracks)) {
      const track = tracks[id];
      const target = targetFor(id) * track.baseVolume;
      track.current += (target - track.current) * LERP_SPEED;
      if (Math.abs(track.current - target) < 0.001) track.current = target;
      track.audio.volume = Math.min(1, Math.max(0, track.current));
    }
  }
  state.rafId = requestAnimationFrame(tick);
}

function ensureLoop() {
  if (state.rafId == null && typeof window !== "undefined") {
    state.rafId = requestAnimationFrame(tick);
  }
}

// Must be called synchronously inside a user-gesture handler (click, etc.)
// the first time — browsers block .play() without one. Safe to call many
// times; only the first call actually does anything. Volume stays 0 (and
// so inaudible) until the scene is active and the user has unmuted.
export function unlockAudio() {
  if (state.unlocked || typeof window === "undefined") return;
  state.unlocked = true;
  ensureTracks();
  ensureLoop();
  Object.values(tracks).forEach(({ audio }) => {
    audio.play().catch(() => {
      // Autoplay still refused for some reason — the next real user gesture
      // (e.g. toggling unmute) will call unlockAudio() again as a no-op-safe
      // retry path isn't needed here since play() only fails silently muted.
    });
  });
}

export function setMuted(next) {
  state.muted = next;
  unlockAudio(); // toggling unmute is itself the required user gesture
  state.listeners.forEach((fn) => fn(state.muted));
}

export function isMuted() {
  return state.muted;
}

export function subscribe(fn) {
  state.listeners.add(fn);
  return () => state.listeners.delete(fn);
}

// Called from page.js whenever `stage` changes — true only while the jet
// hero/scroll experience is mounted, so ambient never plays on the enter
// screen, intro video (which has its own audio), or fleet select.
export function setSceneActive(active) {
  state.sceneActive = active;
}
