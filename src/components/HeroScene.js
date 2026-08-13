"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Html, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { swapFactors } from "@/lib/swapState";

gsap.registerPlugin(ScrollTrigger);

const CAMERA_FOV = 45;
const DARK_COLOR = new THREE.Color("#1a1a1d");
const SWAP_SCALE_FACTOR = 1.0; // swapped-in model's scaled bounding radius relative to the jet's

// A single active HeroScene is ever mounted at a time (page.js keys the
// whole hero subtree by jet id, so switching jets fully unmounts the old
// tree before mounting the new one). This shared, mutable rig is what the
// camera rig, jet, and swap models all read from every frame so they stay
// in sync without prop-drilling — each owns resetting/rebuilding its own
// slice inside its own effect, exactly like the model swaps below, so a
// fresh jet always rebuilds cleanly regardless of what the previous one
// left behind.
const scrollState = { progress: 0 };
const jetRig = { ready: false, meshes: [], sections: [], radius: 1 };
// swapFactors itself lives in @/lib/swapState — imported above — so the
// audio manager can read live crossfade values without pulling in this
// whole three.js/R3F module tree.
const swapRigs = {}; // id -> { ready, meshes, nativeRadius, worldRadius }

function computeSwapFactor(progress, inStart, inEnd, outStart, outEnd) {
  const rise = THREE.MathUtils.smoothstep(progress, inStart, inEnd);
  const fall = 1 - THREE.MathUtils.smoothstep(progress, outStart, outEnd);
  return Math.min(rise, fall);
}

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

function groupNameFor(meshName, partGroups) {
  for (const [group, names] of Object.entries(partGroups)) {
    if (names.some((n) => meshName.includes(n))) return group;
  }
  return "other";
}

function buildRig(scene, jet) {
  const { partGroups, materialOverride, materialTint, cameraPoses } = jet;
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
    const group = groupNameFor(child.name, partGroups);
    groupBoxes[group].expandByObject(child);

    const isArray = Array.isArray(child.material);
    const originalMats = isArray ? child.material : [child.material];

    // Either force a uniform premium finish (for models that ship without
    // their own textures) or clone the model's own materials per-mesh so
    // dimming one part never affects another mesh sharing a material. A
    // `materialTint` (no full override) keeps every texture map — including
    // authentic markings — and just multiplies the base color and nudges
    // metalness/roughness, for a jet that already has good textures but
    // wants a slightly darker, more reflective cinematic finish.
    const clonedMats = originalMats.map((mat) => {
      if (materialOverride) {
        return new THREE.MeshStandardMaterial({
          color: new THREE.Color(materialOverride.color),
          metalness: materialOverride.metalness ?? 0.8,
          roughness: materialOverride.roughness ?? 0.35,
          envMapIntensity: 1.3,
          transparent: true,
        });
      }
      const m = mat.clone();
      m.transparent = true;
      if (materialTint) {
        if (m.color) m.color.multiply(new THREE.Color(materialTint.color));
        if (materialTint.metalness != null) m.metalness = materialTint.metalness;
        if (materialTint.roughness != null) m.roughness = materialTint.roughness;
        if (materialTint.envMapIntensity != null) m.envMapIntensity = materialTint.envMapIntensity;
      }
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

  // Named look-at anchors a jet's camera poses can reference. "center" is
  // the trivial case (lerp toward itself), so every pose can share the same
  // lerp call regardless of which anchor it names.
  const anchors = { center, cockpit: cockpitCenter, rear: rearPoint, landingGear: landingCenter };

  // One camera viewpoint per scroll section, entirely data-driven so jets
  // with different section counts (e.g. Rafale's extra Deep Strike section)
  // each supply their own bespoke orbit — see `cameraPoses` in jets.js.
  const sections = cameraPoses.map((pose) => ({
    theta: pose.theta,
    phi: pose.phi,
    radius: fitRadius * (pose.radiusScale ?? 1),
    lookAt: center.clone().lerp(anchors[pose.look.anchor], pose.look.blend),
  }));

  jetRig.meshes = meshes;
  jetRig.sections = sections;
  jetRig.radius = radius;
  jetRig.ready = true;
}

// Builds materials for a swapped-in model: either a forced uniform finish
// (e.g. the generic dark-metal engine) or the model's own textured
// materials preserved and made transparent for the crossfade (the missile).
function buildSwapMaterials(scene, materialOverride) {
  const meshes = [];

  scene.traverse((child) => {
    if (!child.isMesh) return;
    const isArray = Array.isArray(child.material);
    const originalMats = isArray ? child.material : [child.material];
    const newMats = originalMats.map((mat) => {
      if (materialOverride) {
        return new THREE.MeshStandardMaterial({
          color: new THREE.Color(materialOverride.color),
          metalness: materialOverride.metalness ?? 0.8,
          roughness: materialOverride.roughness ?? 0.3,
          envMapIntensity: 1.5,
          transparent: true,
          opacity: 0,
        });
      }
      const m = mat.clone();
      m.transparent = true;
      m.opacity = 0;
      return m;
    });
    child.material = isArray ? newMats : newMats[0];
    child.visible = false;
    newMats.forEach((m) => meshes.push({ material: m, mesh: child }));
  });

  return meshes;
}

function Jet({ jet }) {
  const ref = useRef();
  const { scene } = useGLTF(jet.modelPath);

  useEffect(() => {
    jetRig.ready = false;
    buildRig(scene, jet);
  }, [scene, jet]);

  useFrame((state, delta) => {
    const factors = Object.values(swapFactors).map((s) => s.factor);
    const swapFactor = factors.length ? Math.max(...factors) : 0;

    if (ref.current) {
      ref.current.rotation.y += delta * 0.03; // slow cinematic idle drift
      ref.current.visible = swapFactor < 0.985; // hide once a swapped-in model fully takes over
    }

    if (!jetRig.ready) return;
    const focus = jet.focus;
    const p = scrollState.progress * (focus.length - 1);
    const i = Math.min(Math.floor(p), focus.length - 2);
    const f = p - i;
    const focusA = focus[i];
    const focusB = focus[i + 1];
    const jetVisibility = 1 - swapFactor; // crossfade out during a swap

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

function SwapModel({ swap }) {
  const groupRef = useRef(); // tracks the on-screen position (the section's look-at point)
  const spinRef = useRef(); // scaled + spun independently of the position tracking above
  const { scene } = useGLTF(swap.modelPath);

  useEffect(() => {
    // Reset fresh on every mount — including a leftover crossfade factor
    // from a previously displayed jet — so nothing flashes stale state.
    swapFactors[swap.id] = { factor: 0 };
    const swapRig = { ready: false, meshes: [], nativeRadius: 1, worldRadius: 0 };
    swapRigs[swap.id] = swapRig;

    swapRig.meshes = buildSwapMaterials(scene, swap.materialOverride);

    // Center on the swap model's own geometry immediately — this only reads
    // its own bounding box, so it can never race against the jet's load.
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    scene.position.sub(center);
    swapRig.nativeRadius = Math.max(size.length() * 0.5, 0.001);
    swapRig.ready = true;

    // Different jets use different swap ids (e.g. F-22's "missile" vs
    // Rafale's "meteor"), so without this cleanup a ex-jet's id lingers in
    // these shared objects forever after switching — corrupting the next
    // jet's max-of-all-swap-factors visibility check, and (now that audio
    // reads these same factors) potentially triggering a sound for a swap
    // that isn't even part of the current jet.
    return () => {
      delete swapFactors[swap.id];
      delete swapRigs[swap.id];
    };
  }, [scene, swap]);

  useFrame((state, delta) => {
    const swapRig = swapRigs[swap.id];
    if (!swapRig?.ready || !groupRef.current || !spinRef.current) return;

    // Re-derive scale from the jet's radius every frame (rather than once)
    // so a jetRig that isn't ready yet on the very first frames self-corrects
    // instead of permanently locking in a bad early value.
    const jetRadius = jetRig.ready ? jetRig.radius : swapRig.nativeRadius;
    const worldRadius = jetRadius * SWAP_SCALE_FACTOR;
    spinRef.current.scale.setScalar(worldRadius / swapRig.nativeRadius);
    swapRig.worldRadius = worldRadius;

    const factor = swapFactors[swap.id]?.factor ?? 0;
    const visible = factor > 0.015;
    groupRef.current.visible = visible;

    const section = jetRig.sections[swap.sectionIndex];
    if (jetRig.ready && section) {
      groupRef.current.position.lerp(section.lookAt, 0.08);
    }
    if (visible) {
      spinRef.current.rotation.y += delta * 0.15; // slow idle spin while on display
    }

    for (const entry of swapRig.meshes) {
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

function SwapDriver({ jet }) {
  useFrame(() => {
    jet.swaps.forEach((swap) => {
      const state = swapFactors[swap.id];
      if (!state) return;
      const target = computeSwapFactor(
        scrollState.progress,
        swap.fadeIn[0],
        swap.fadeIn[1],
        swap.fadeOut[0],
        swap.fadeOut[1]
      );
      state.factor += (target - state.factor) * 0.06;
    });
  });
  return null;
}

function CameraRig({ jet }) {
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
    // centered at full display, seamless orbit otherwise. Swap windows never
    // overlap, so at most one of these blends is ever active.
    let targetPos = orbitPos.clone();
    let targetLook = orbitLook.clone();
    const fitDenom = Math.sin(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);

    jet.swaps.forEach((swap) => {
      const factor = swapFactors[swap.id]?.factor ?? 0;
      if (factor <= 0) return;
      const section = sections[swap.sectionIndex];
      if (!section) return;
      const swapRig = swapRigs[swap.id];
      const fitRadius = swapRig?.worldRadius
        ? (swapRig.worldRadius / fitDenom) * (swap.fitMargin ?? 1.1)
        : section.radius;
      const frozenLook = section.lookAt;
      const frozenPos = orbitPosition(frozenLook, fitRadius, section.theta, section.phi);
      targetPos.lerp(frozenPos, factor);
      targetLook.lerp(frozenLook, factor);
    });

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
  useEffect(() => {
    scrollState.progress = 0;
    const trigger = ScrollTrigger.create({
      trigger: "#scroll-container",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      },
    });
    ScrollTrigger.refresh();
    return () => trigger.kill();
  }, []);

  return null;
}

export default function HeroScene({ jet }) {
  return (
    <div className="fixed inset-0">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 2, 10], fov: CAMERA_FOV }}>
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.3} />
          <directionalLight position={[-5, 3, -5]} intensity={0.7} color="#ee2c3c" />
          <Jet jet={jet} />
          {jet.swaps.map((swap) => (
            <SwapModel key={swap.id} swap={swap} />
          ))}
          <SwapDriver jet={jet} />
          <CameraRig jet={jet} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
      <ScrollHook />
    </div>
  );
}

// Targeted preload for exactly one jet — its own model plus whichever swap
// models it uses (e.g. F-22 -> f22 + engine + missile). Called from page.js
// the moment a jet is picked, so the fetch starts during the black
// transition screen instead of waiting for HeroScene to mount. Deliberately
// NOT called for every jet up front — that was the original all-8-at-once
// preload this replaces, which forced every visitor to download ~37MB of
// glb before ever reaching the fleet screen.
export function preloadJetModels(jet) {
  useGLTF.preload(jet.modelPath);
  jet.swaps.forEach((swap) => useGLTF.preload(swap.modelPath));
}
