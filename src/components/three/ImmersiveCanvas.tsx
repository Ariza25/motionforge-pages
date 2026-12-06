import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import {
  Smartphone3D,
  type ViewOverrideMode,
} from '@/components/three/Smartphone3D';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

interface CameraRigProps {
  progressRef: MutableRefObject<number>;
  viewOverride: ViewOverrideMode;
  reducedMotion: boolean;
}

/**
 * Keeps the smartphone centered inside its dedicated Split-Stage 3D frame with zero clipping,
 * zooming smoothly for close-ups (cameras / exploded view) and subtly tracking the pointer.
 */
function StageCameraRig({ progressRef, viewOverride, reducedMotion }: CameraRigProps) {
  const { camera } = useThree();
  const smoothed = useRef(0);

  useFrame((state, delta) => {
    smoothed.current = THREE.MathUtils.damp(
      smoothed.current,
      progressRef.current,
      4.5,
      delta
    );
    const p = smoothed.current;

    let targetZ = 5.95;
    let targetY = 0.04;

    if (viewOverride === 'exploded') {
      targetZ = 6.5;
      targetY = 0.16;
    } else if (viewOverride === 'cameras') {
      targetZ = 5.45;
      targetY = 0.24;
    } else if (viewOverride === 'front') {
      targetZ = 5.85;
      targetY = 0.0;
    } else {
      if (p < 0.28) {
        const t = p / 0.28;
        targetZ = THREE.MathUtils.lerp(5.9, 5.45, t);
        targetY = THREE.MathUtils.lerp(0.0, 0.22, t);
      } else if (p < 0.56) {
        const t = (p - 0.28) / 0.28;
        targetZ = THREE.MathUtils.lerp(5.45, 6.5, t);
        targetY = THREE.MathUtils.lerp(0.22, 0.14, t);
      } else if (p < 0.8) {
        targetZ = 6.5;
        targetY = 0.14;
      } else {
        const t = Math.min(1, (p - 0.8) / 0.2);
        targetZ = THREE.MathUtils.lerp(6.5, 5.85, t);
        targetY = THREE.MathUtils.lerp(0.14, 0.04, t);
      }
    }

    const mouseX = reducedMotion ? 0 : state.pointer.x * 0.22;
    const mouseY = reducedMotion ? 0 : state.pointer.y * 0.12;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, mouseX, 4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY + mouseY, 4, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4, delta);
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
        className="h-56 w-56 rounded-full blur-3xl opacity-60"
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
          camera={{ position: [0, 0, 5.95], fov: 35, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.24,
          }}
        >
          <ambientLight intensity={0.5} />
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

          <Smartphone3D
            config={scene3D}
            activeFinish={activeFinish}
            progressRef={progressRef}
            viewOverride={viewOverride}
            reducedMotion={reducedMotion}
          />

          {!reducedMotion && (
            <Sparkles
              count={32}
              scale={6.4}
              size={1.8}
              speed={0.26}
              opacity={0.48}
              color={activeFinish.accentColor}
            />
          )}

          <ContactShadows
            position={[0, -2.1, 0]}
            opacity={0.44}
            scale={7.5}
            blur={2.6}
            far={4.5}
            color="#000000"
          />

          <StageCameraRig
            progressRef={progressRef}
            viewOverride={viewOverride}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
