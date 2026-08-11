"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Html, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const scrollState = { progress: 0 };
const CAMERA_FOV = 45;

// Named mesh groups from the F-22 glb — used to target the spotlight.
const PART_GROUPS = {
  airframe: ["F-22-airframe"],
  cockpit: ["F-22-canopy", "F-22-cockpit", "F-22-hud", "F-22-instrGlass"],
  landingGear: ["F-22-landingOff", "F-22-landingOn", "F-22-landingOnLight"],
};

// Per-section highlight weight (1 = full brightness, low = dimmed) for each group.
// Index matches the 6 scroll sections: hero, airframe, cockpit, propulsion, armament, gear.
const FOCUS = [
  { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
  { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
  { airframe: 0.28, cockpit: 1, landingGear: 0.22, other: 0.28 },
  { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
  { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
  { airframe: 0.28, cockpit: 0.22, landingGear: 1, other: 0.28 },
];

const DARK_COLOR = new THREE.Color("#1a1a1d");

// Shared, mutable rig populated once the model loads. The camera rig and the
// dimming logic both read from this every frame so they stay in sync without
// prop-drilling between sibling R3F components.
const jetRig = {
  ready: false,
  meshes: [], // { material, group, originalColor, weight }
  sections: [], // { theta, phi, radius, lookAt: Vector3 } per scroll section
  radius: 1,
};

// Per-model swap windows: each fades in over its rise window, holds, then
// fades back out over its fall window, handing back to the jet. 6 sections
// spaced at 0.2 each (hero 0, airframe 0.2, cockpit 0.4, propulsion 0.6,
// armament 0.8, gear 1.0) — each window is centered on its section's
// landmark with a gap to its neighbor so the two swaps never overlap.
const PROP_FADE_IN_START = 0.52;
const PROP_FADE_IN_END = 0.57;
const PROP_FADE_OUT_START = 0.63;
const PROP_FADE_OUT_END = 0.68;

const ARM_FADE_IN_START = 0.72;
const ARM_FADE_IN_END = 0.77;
const ARM_FADE_OUT_START = 0.83;
const ARM_FADE_OUT_END = 0.88;

function computeSwapFactor(progress, inStart, inEnd, outStart, outEnd) {
  const rise = THREE.MathUtils.smoothstep(progress, inStart, inEnd);
  const fall = 1 - THREE.MathUtils.smoothstep(progress, outStart, outEnd);
  return Math.min(rise, fall);
}

// Damped 0..1 crossfade values (0 = jet fully shown, 1 = swapped-in model
// fully shown), read by Jet, CameraRig, and the respective model component
// so their fades and camera lock-on stay mirrored.
const engineSwap = { factor: 0 };
const missileSwap = { factor: 0 };

const engineRig = {
  ready: false,
  meshes: [], // { material, mesh }
  nativeRadius: 1, // engine's own bounding radius, pre-scale — set once, never re-raced
  worldRadius: 0, // current scaled bounding radius, recomputed every frame
};

const missileRig = {
  ready: false,
  meshes: [], // { material, mesh }
  nativeRadius: 1,
  worldRadius: 0,
};

const SWAP_SCALE_FACTOR = 1.0; // swapped-in model's scaled bounding radius relative to the jet's
const ENGINE_FIT_MARGIN = 1.05; // tighter than the jet's 1.3 — a close, filling "reveal" shot
const MISSILE_FIT_MARGIN = 1.15; // a touch more headroom for the missile's elongated shape

function orbitPosition(target, radius, theta, phi) {
  return new THREE.Vector3(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta)
  );
}

// Shortest-path angle interpolation, so the camera sweeps the short way
// around rather than snapping the long way when angles wrap past 2π.
function lerpAngle(a, b, t) {
  const diff = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + diff * t;
}

function groupNameFor(meshName) {
  for (const [group, names] of Object.entries(PART_GROUPS)) {
    if (names.some((n) => meshName.includes(n))) return group;
  }
  return "other";
}

function buildRig(scene) {
  scene.updateMatrixWorld(true);

  const meshes = [];
  const groupBoxes = {
    airframe: new THREE.Box3(),
    cockpit: new THREE.Box3(),
    landingGear: new THREE.Box3(),
    other: new THREE.Box3(),
  };

  scene.traverse((child) => {
    if (!child.isMesh) return;
    const group = groupNameFor(child.name);
    groupBoxes[group].expandByObject(child);

    // Clone materials per-mesh so dimming one part never affects another
    // mesh that happened to share the same material instance.
    const isArray = Array.isArray(child.material);
    const originalMats = isArray ? child.material : [child.material];
    const clonedMats = originalMats.map((mat) => {
      const m = mat.clone();
      m.transparent = true;
      return m;
    });
    child.material = isArray ? clonedMats : clonedMats[0];

    clonedMats.forEach((m) => {
      meshes.push({
        material: m,
        group,
        originalColor: m.color ? m.color.clone() : null,
        weight: 1,
      });
    });
  });

  const overallBox = new THREE.Box3().setFromObject(scene);
  const center = overallBox.getCenter(new THREE.Vector3());
  const size = overallBox.getSize(new THREE.Vector3());
  const radius = Math.max(size.length() * 0.5, 0.001);

  const cockpitCenter = groupBoxes.cockpit.isEmpty()
    ? center.clone()
    : groupBoxes.cockpit.getCenter(new THREE.Vector3());
  const landingCenter = groupBoxes.landingGear.isEmpty()
    ? center.clone()
    : groupBoxes.landingGear.getCenter(new THREE.Vector3());

  // Derive "forward" from where the cockpit actually sits relative to the
  // jet's center, rather than assuming a world axis — works regardless of
  // how the source glb is oriented.
  const forwardDir = cockpitCenter.clone().sub(center);
  if (forwardDir.lengthSq() < 1e-6) forwardDir.set(0, 0, 1);
  forwardDir.normalize();
  const rearPoint = center.clone().addScaledVector(forwardDir, -radius * 0.5);

  const fovRad = THREE.MathUtils.degToRad(CAMERA_FOV);
  const fitRadius = (radius / Math.sin(fovRad / 2)) * 1.3; // whole-jet framing, with margin

  const lookHero = center.clone();
  const lookAirframe = center.clone();
  const lookCockpit = center.clone().lerp(cockpitCenter, 0.7);
  const lookPropulsion = center.clone().lerp(rearPoint, 0.6);
  const lookArmament = center.clone(); // internal weapons bays sit mid-belly, near overall center
  const lookGear = center.clone().lerp(landingCenter, 0.75);

  const sections = [
    { theta: 0.5, phi: 1.15, radius: fitRadius, lookAt: lookHero },
    { theta: 1.3, phi: 1.0, radius: fitRadius * 0.95, lookAt: lookAirframe },
    { theta: 0.25, phi: 1.25, radius: fitRadius * 0.5, lookAt: lookCockpit },
    { theta: 2.6, phi: 1.05, radius: fitRadius * 0.65, lookAt: lookPropulsion },
    { theta: 3.3, phi: 1.2, radius: fitRadius * 0.6, lookAt: lookArmament },
    { theta: 4.0, phi: 1.85, radius: fitRadius * 0.55, lookAt: lookGear },
  ];

  jetRig.meshes = meshes;
  jetRig.sections = sections;
  jetRig.radius = radius;
  jetRig.ready = true;
}

function buildEngineMaterials(scene) {
  const meshes = [];

  scene.traverse((child) => {
    if (!child.isMesh) return;
    const metal = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2e3136"),
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0,
    });
    child.material = metal;
    child.visible = false;
    meshes.push({ material: metal, mesh: child });
  });

  engineRig.meshes = meshes;
  engineRig.ready = true;
}

// Unlike the engine, the missile keeps its original textured materials —
// just cloned (so dimming/fading never leaks into a shared instance) and
// made transparent for the crossfade.
function buildMissileMaterials(scene) {
  const meshes = [];

  scene.traverse((child) => {
    if (!child.isMesh) return;
    const isArray = Array.isArray(child.material);
    const originalMats = isArray ? child.material : [child.material];
    const clonedMats = originalMats.map((mat) => {
      const m = mat.clone();
      m.transparent = true;
      m.opacity = 0;
      return m;
    });
    child.material = isArray ? clonedMats : clonedMats[0];
    child.visible = false;
    clonedMats.forEach((m) => meshes.push({ material: m, mesh: child }));
  });

  missileRig.meshes = meshes;
  missileRig.ready = true;
}

function Jet() {
  const ref = useRef();
  const { scene } = useGLTF("/models/f22.glb");

  useEffect(() => {
    jetRig.ready = false;
    buildRig(scene);
  }, [scene]);

  useFrame((state, delta) => {
    const swapFactor = Math.max(engineSwap.factor, missileSwap.factor);

    if (ref.current) {
      ref.current.rotation.y += delta * 0.03; // slow cinematic idle drift
      ref.current.visible = swapFactor < 0.985; // hide once a swapped-in model fully takes over
    }

    if (!jetRig.ready) return;
    const p = scrollState.progress * (FOCUS.length - 1);
    const i = Math.min(Math.floor(p), FOCUS.length - 2);
    const f = p - i;
    const focusA = FOCUS[i];
    const focusB = FOCUS[i + 1];
    const jetVisibility = 1 - swapFactor; // crossfade out during the propulsion/armament swaps

    for (const entry of jetRig.meshes) {
      const target = THREE.MathUtils.lerp(focusA[entry.group], focusB[entry.group], f);
      entry.weight += (target - entry.weight) * 0.07;
      if (entry.originalColor) {
        entry.material.color.copy(entry.originalColor).lerp(DARK_COLOR, 1 - entry.weight);
      }
      entry.material.opacity = THREE.MathUtils.lerp(0.82, 1, entry.weight) * jetVisibility;
    }
  });

  return <primitive ref={ref} object={scene} />;
}

function Engine() {
  const groupRef = useRef(); // tracks the on-screen position (the propulsion look-at point)
  const spinRef = useRef(); // scaled + spun independently of the position tracking above
  const { scene } = useGLTF("/models/engine.glb");

  useEffect(() => {
    engineRig.ready = false;
    buildEngineMaterials(scene);

    // Center on the engine's own geometry immediately — this only reads the
    // engine's own bounding box, so it can never race against the jet's load.
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    scene.position.sub(center);
    engineRig.nativeRadius = Math.max(size.length() * 0.5, 0.001);

    engineRig.ready = true;
  }, [scene]);

  useFrame((state, delta) => {
    if (!engineRig.ready || !groupRef.current || !spinRef.current) return;

    // Re-derive scale from the jet's radius every frame (rather than once)
    // so a jetRig that isn't ready yet on the very first frames self-corrects
    // instead of permanently locking in a bad early value.
    const jetRadius = jetRig.ready ? jetRig.radius : engineRig.nativeRadius;
    const worldRadius = jetRadius * SWAP_SCALE_FACTOR;
    spinRef.current.scale.setScalar(worldRadius / engineRig.nativeRadius);
    engineRig.worldRadius = worldRadius;

    const factor = engineSwap.factor;
    const visible = factor > 0.015;
    groupRef.current.visible = visible;

    if (jetRig.ready && jetRig.sections[3]) {
      groupRef.current.position.lerp(jetRig.sections[3].lookAt, 0.08);
    }
    if (visible) {
      spinRef.current.rotation.y += delta * 0.15; // slow idle spin while on display
    }

    for (const entry of engineRig.meshes) {
      entry.material.opacity = factor;
      entry.mesh.visible = visible;
    }
  });

  return (
    <group ref={groupRef}>
      <group ref={spinRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

function Missile() {
  const groupRef = useRef(); // tracks the on-screen position (the armament look-at point)
  const spinRef = useRef(); // scaled + spun independently of the position tracking above
  const { scene } = useGLTF("/models/missile.glb");

  useEffect(() => {
    missileRig.ready = false;
    buildMissileMaterials(scene);

    // Center on the missile's own geometry immediately — this only reads
    // the missile's own bounding box, so it can never race against the jet's load.
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    scene.position.sub(center);
    missileRig.nativeRadius = Math.max(size.length() * 0.5, 0.001);

    missileRig.ready = true;
  }, [scene]);

  useFrame((state, delta) => {
    if (!missileRig.ready || !groupRef.current || !spinRef.current) return;

    // Re-derive scale from the jet's radius every frame (rather than once)
    // so a jetRig that isn't ready yet on the very first frames self-corrects
    // instead of permanently locking in a bad early value.
    const jetRadius = jetRig.ready ? jetRig.radius : missileRig.nativeRadius;
    const worldRadius = jetRadius * SWAP_SCALE_FACTOR;
    spinRef.current.scale.setScalar(worldRadius / missileRig.nativeRadius);
    missileRig.worldRadius = worldRadius;

    const factor = missileSwap.factor;
    const visible = factor > 0.015;
    groupRef.current.visible = visible;

    if (jetRig.ready && jetRig.sections[4]) {
      groupRef.current.position.lerp(jetRig.sections[4].lookAt, 0.08);
    }
    if (visible) {
      spinRef.current.rotation.y += delta * 0.15; // slow idle spin while on display
    }

    for (const entry of missileRig.meshes) {
      entry.material.opacity = factor;
      entry.mesh.visible = visible;
    }
  });

  return (
    <group ref={groupRef}>
      <group ref={spinRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

function SwapDriver() {
  useFrame(() => {
    const engineTarget = computeSwapFactor(
      scrollState.progress,
      PROP_FADE_IN_START,
      PROP_FADE_IN_END,
      PROP_FADE_OUT_START,
      PROP_FADE_OUT_END
    );
    engineSwap.factor += (engineTarget - engineSwap.factor) * 0.06;

    const missileTarget = computeSwapFactor(
      scrollState.progress,
      ARM_FADE_IN_START,
      ARM_FADE_IN_END,
      ARM_FADE_OUT_START,
      ARM_FADE_OUT_END
    );
    missileSwap.factor += (missileTarget - missileSwap.factor) * 0.06;
  });
  return null;
}

function CameraRig() {
  const { camera } = useThree();
  const lookAt = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  useFrame(() => {
    if (!jetRig.ready) return;
    const sections = jetRig.sections;
    const p = scrollState.progress * (sections.length - 1);
    const i = Math.min(Math.floor(p), sections.length - 2);
    const f = p - i;
    const a = sections[i];
    const b = sections[i + 1];

    // Interpolate theta/phi/radius (not raw Cartesian positions) so the
    // camera arcs smoothly around the jet between viewpoints instead of
    // cutting a straight line through the model.
    const theta = lerpAngle(a.theta, b.theta, f);
    const phi = THREE.MathUtils.lerp(a.phi, b.phi, f);
    const radius = THREE.MathUtils.lerp(a.radius, b.radius, f);
    const orbitLook = a.lookAt.clone().lerp(b.lookAt, f);
    const orbitPos = orbitPosition(orbitLook, radius, theta, phi);

    // The normal orbit keeps sweeping toward the next section through each
    // swap window, which would carry the swapped-in model (fixed in place)
    // off frame. Blend the camera toward a pose locked onto whichever model
    // is currently on display, proportional to its visibility — steady and
    // centered at full display, seamless orbit otherwise. The two windows
    // never overlap, so at most one of these blends is ever active.
    let targetPos = orbitPos.clone();
    let targetLook = orbitLook.clone();
    const fitDenom = Math.sin(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);

    const propulsionSection = sections[3];
    if (propulsionSection && engineSwap.factor > 0) {
      const engineFitRadius = engineRig.worldRadius
        ? (engineRig.worldRadius / fitDenom) * ENGINE_FIT_MARGIN
        : propulsionSection.radius;
      const frozenLook = propulsionSection.lookAt;
      const frozenPos = orbitPosition(frozenLook, engineFitRadius, propulsionSection.theta, propulsionSection.phi);
      targetPos.lerp(frozenPos, engineSwap.factor);
      targetLook.lerp(frozenLook, engineSwap.factor);
    }

    const armamentSection = sections[4];
    if (armamentSection && missileSwap.factor > 0) {
      const missileFitRadius = missileRig.worldRadius
        ? (missileRig.worldRadius / fitDenom) * MISSILE_FIT_MARGIN
        : armamentSection.radius;
      const frozenLook = armamentSection.lookAt;
      const frozenPos = orbitPosition(frozenLook, missileFitRadius, armamentSection.theta, armamentSection.phi);
      targetPos.lerp(frozenPos, missileSwap.factor);
      targetLook.lerp(frozenLook, missileSwap.factor);
    }

    if (!initialized.current) {
      camera.position.copy(targetPos);
      lookAt.current.copy(targetLook);
      initialized.current = true;
    } else {
      camera.position.lerp(targetPos, 0.06);
      lookAt.current.lerp(targetLook, 0.06);
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className="w-32 h-px bg-vantis-faint overflow-hidden">
          <div className="h-full bg-vantis-red transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <p className="font-body text-vantis-grey text-xs tracking-[0.3em] uppercase whitespace-nowrap">
          Loading Aircraft · {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

function ScrollHook() {
  const ref = useRef(false);
  if (typeof window !== "undefined" && !ref.current) {
    ref.current = true;
    requestAnimationFrame(() => {
      ScrollTrigger.create({
        trigger: "#scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollState.progress = self.progress;
        },
      });
    });
  }
  return null;
}

export default function HeroScene() {
  return (
    <div className="fixed inset-0">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 2, 10], fov: CAMERA_FOV }}>
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.3} />
          <directionalLight position={[-5, 3, -5]} intensity={0.7} color="#ee2c3c" />
          <Jet />
          <Engine />
          <Missile />
          <SwapDriver />
          <CameraRig />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
      <ScrollHook />
    </div>
  );
}

useGLTF.preload("/models/f22.glb");
useGLTF.preload("/models/engine.glb");
useGLTF.preload("/models/missile.glb");
