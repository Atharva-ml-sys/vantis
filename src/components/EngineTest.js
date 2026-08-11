"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF, Environment, OrbitControls, Bounds, Html, useProgress } from "@react-three/drei";

function Engine() {
  const { scene } = useGLTF("/models/engine.glb");
  return <primitive object={scene} />;
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <p className="font-body text-vantis-red text-sm tracking-widest whitespace-nowrap">
        {Math.round(progress)}%
      </p>
    </Html>
  );
}

export default function EngineTest() {
  return (
    <div className="fixed inset-0 bg-vantis-black">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5], fov: 45 }}>
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} />
          <directionalLight position={[-5, 3, -5]} intensity={0.8} color="#ee2c3c" />
          <Bounds fit clip observe margin={1.2}>
            <Engine />
          </Bounds>
          <Environment preset="city" />
          <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={1} />
        </Suspense>
      </Canvas>
      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 font-body text-vantis-grey text-xs tracking-[0.3em] uppercase">
        Engine Quality Test · Drag to rotate · Scroll to zoom
      </p>
    </div>
  );
}