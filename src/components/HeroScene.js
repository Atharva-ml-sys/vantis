"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Stage, Environment, Html, useProgress } from "@react-three/drei";

// The jet model with slow cinematic auto-rotation
function Jet() {
  const ref = useRef();
  const { scene } = useGLTF("/models/f22.glb");

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime;
      ref.current.rotation.y = Math.sin(t * 0.2) * 0.5 + 0.3;
      ref.current.position.y = Math.sin(t * 0.4) * 0.05;
    }
  });

  return <primitive ref={ref} object={scene} />;
}

// Loading indicator shown while the model streams
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 -translate-x-[22%]">
        <div className="w-32 h-px bg-vantis-faint overflow-hidden">
          <div
            className="h-full bg-vantis-red transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="font-body text-vantis-grey text-xs tracking-[0.3em] uppercase whitespace-nowrap">
          Loading Aircraft · {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

export default function HeroScene() {
  return (
    <div className="absolute inset-0 translate-x-[22%]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 45 }}
      >
        <Suspense fallback={<Loader />}>
          <Stage
            environment={null}
            intensity={0.4}
            adjustCamera={1.3}
            shadows={{ type: "contact", opacity: 0.35, blur: 3 }}
          >
            <Jet />
          </Stage>
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/f22.glb");