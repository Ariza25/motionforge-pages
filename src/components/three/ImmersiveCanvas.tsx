import { useEffect, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import {
  Smartphone3D,
  type ViewOverrideMode,
} from '@/components/three/Smartphone3D';
import { Watch3D } from '@/components/three/Watch3D';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

function SubtleCameraDrift({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();

  useFrame((state, delta) => {
    const mx = reducedMotion ? 0 : state.pointer.x * 0.16;
    const my = reducedMotion ? 0 : state.pointer.y * 0.1;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, mx, 3.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, my, 3.5, delta);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

interface ImmersiveCanvasProps {
  config: SiteConfig;
  activeFinish: DeviceFinishOption;
  progressRef: MutableRefObject<number>;
  viewOverride: ViewOverrideMode;
  className?: string;
}

function WebGLFallback() {
  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
      <div
        className="h-64 w-64 rounded-full blur-3xl opacity-60"
        style={{ background: 'var(--mf-glow-1)' }}
      />
    </div>
  );
}

export function ImmersiveCanvas({
  config,
  activeFinish,
  progressRef,
  viewOverride,
  className = '',
}: ImmersiveCanvasProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const scene3D = config.immersive3D;
  if (!scene3D?.enabled) return null;

  return (
    <div className={`h-full w-full ${className}`} aria-hidden="true">
      <SceneErrorBoundary fallback={<WebGLFallback />}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 6.85], fov: 34, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.24,
          }}
        >
          <ambientLight intensity={0.48} />
          <directionalLight position={[5, 6, 5]} intensity={2.25} color="#FFFFFF" />
          <directionalLight position={[-5, 3, -5]} intensity={1.85} color="#F5EFE6" />
          <pointLight position={[-4.5, -2.5, 3.5]} intensity={2.2} color={activeFinish.screenGlow} />
          <pointLight position={[4, -2, -3]} intensity={1.9} color={activeFinish.accentColor} />

          <Environment resolution={256} frames={1}>
            <group rotation={[-Math.PI / 4, 0, 0.5]}>
              <Lightformer
                form="rect"
                intensity={3.6}
                position={[0, 6, 2]}
                scale={[12, 2.6, 1]}
                color="#FFFFFF"
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[-6, 1, 3]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[9, 2.2, 1]}
                color="#F8F1E5"
              />
              <Lightformer
                form="rect"
                intensity={2.4}
                position={[6, -1, -3]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[9, 2.2, 1]}
                color="#DBEAFE"
              />
              <Lightformer
                form="ring"
                intensity={1.6}
                position={[0, -4, 4]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={7}
                color="#FFFFFF"
              />
            </group>
          </Environment>

          {scene3D.archetype === 'watch-chronograph' ? (
            <Watch3D
              config={scene3D}
              activeFinish={activeFinish}
              progressRef={progressRef}
              viewOverride={viewOverride}
              reducedMotion={reducedMotion}
            />
          ) : (
            <Smartphone3D
              config={scene3D}
              activeFinish={activeFinish}
              progressRef={progressRef}
              viewOverride={viewOverride}
              reducedMotion={reducedMotion}
            />
          )}

          {!reducedMotion && (
            <Sparkles
              count={42}
              scale={[11, 6, 5]}
              size={1.9}
              speed={0.26}
              opacity={0.48}
              color={activeFinish.accentColor}
            />
          )}

          <ContactShadows
            position={[0, -1.85, 0]}
            opacity={0.34}
            scale={14}
            blur={2.8}
            far={4.5}
            color="#000000"
          />

          <SubtleCameraDrift reducedMotion={reducedMotion} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
