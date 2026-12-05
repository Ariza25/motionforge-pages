import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { ProceduralSculpture } from '@/components/three/ProceduralSculpture';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import type { SiteConfig } from '@/types/siteConfig';

interface CameraRigProps {
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  compact: boolean;
}

/**
 * 4-Act Cinematic Camera Choreography synced smoothly to scroll progress (0 -> 1):
 * - Act I   (0.00 - 0.25): Centered monumental hero approach
 * - Act II  (0.25 - 0.50): Slides camera right (frames 3D sculpture on left for right-aligned copy)
 * - Act III (0.50 - 0.78): Sweeps left & elevated for Apple-style Exploded View inspection
 * - Act IV  (0.78 - 1.00): Pulls back to wide poised finale silhouette
 */
function ScrollytellingCameraRig({ progressRef, reducedMotion, compact }: CameraRigProps) {
  const { camera, size } = useThree();
  const smoothed = useRef(0);
  const targetPos = useRef(new THREE.Vector3(0, 0, 5.4));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    if (compact) {
      const px = reducedMotion ? 0 : state.pointer.x * 0.45;
      const py = reducedMotion ? 0 : state.pointer.y * 0.28;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, px, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.25 + py, 4, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 4.6, 4, delta);
      camera.lookAt(0, 0, 0);
      return;
    }

    smoothed.current = THREE.MathUtils.damp(
      smoothed.current,
      progressRef.current,
      4.5,
      delta
    );
    const p = smoothed.current;
    const isMobile = size.width < 768;
    const xAmp = isMobile ? 0.35 : 1.0;
    const zBase = isMobile ? 6.6 : 5.2;

    if (p < 0.28) {
      const t = p / 0.28;
      targetPos.current.set(
        THREE.MathUtils.lerp(0, 1.95 * xAmp, t),
        THREE.MathUtils.lerp(-0.15, 0.45, t),
        THREE.MathUtils.lerp(zBase, zBase - 0.35, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(0, 0.75 * xAmp, t), 0, 0);
    } else if (p < 0.58) {
      const t = (p - 0.28) / 0.3;
      targetPos.current.set(
        THREE.MathUtils.lerp(1.95 * xAmp, -1.95 * xAmp, t),
        THREE.MathUtils.lerp(0.45, 0.85, t),
        THREE.MathUtils.lerp(zBase - 0.35, zBase + 0.15, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(0.75 * xAmp, -0.75 * xAmp, t), 0.05, 0);
    } else if (p < 0.82) {
      const t = (p - 0.58) / 0.24;
      targetPos.current.set(
        THREE.MathUtils.lerp(-1.95 * xAmp, -1.35 * xAmp, t),
        THREE.MathUtils.lerp(0.85, 0.4, t),
        THREE.MathUtils.lerp(zBase + 0.15, zBase + 0.65, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(-0.75 * xAmp, -0.35 * xAmp, t), 0, 0);
    } else {
      const t = Math.min(1, (p - 0.82) / 0.18);
      targetPos.current.set(
        THREE.MathUtils.lerp(-1.35 * xAmp, 0, t),
        THREE.MathUtils.lerp(0.4, 0.18, t),
        THREE.MathUtils.lerp(zBase + 0.65, zBase + 1.05, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(-0.35 * xAmp, 0, t), 0, 0);
    }

    // Add subtle pointer drift for tactile depth
    const mouseX = reducedMotion ? 0 : state.pointer.x * 0.28;
    const mouseY = reducedMotion ? 0 : state.pointer.y * 0.18;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetPos.current.x + mouseX,
      3.8,
      delta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetPos.current.y + mouseY,
      3.8,
      delta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetPos.current.z,
      3.8,
      delta
    );

    currentLook.current.lerp(targetLook.current, Math.min(1, delta * 4.5));
    camera.lookAt(currentLook.current);
  });

  return null;
}

interface ImmersiveCanvasProps {
  config: SiteConfig;
  progressRef: MutableRefObject<number>;
  compact?: boolean;
  className?: string;
}

function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div
        className="h-64 w-64 rounded-full blur-3xl opacity-60"
        style={{ background: 'var(--mf-glow-1)' }}
      />
    </div>
  );
}

export function ImmersiveCanvas({
  config,
  progressRef,
  compact = false,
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

  const isLight = config.theme.mode === 'light';

  return (
    <div className={`h-full w-full ${className}`} aria-hidden="true">
      <SceneErrorBoundary fallback={<WebGLFallback />}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, compact ? 4.6 : 5.2], fov: 40, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: isLight ? 1.15 : 1.25,
          }}
        >
          <ambientLight intensity={isLight ? 0.9 : 0.4} />
          <directionalLight
            position={[5, 6, 5]}
            intensity={isLight ? 1.8 : 2.1}
            color="#FFFFFF"
          />
          <pointLight
            position={[-4.5, -2.5, 3]}
            intensity={isLight ? 1.4 : 2.8}
            color={scene3D.rimLightColor}
          />
          <pointLight
            position={[3.5, -3.5, -2]}
            intensity={1.6}
            color={scene3D.emissiveColor}
          />

          {/* Procedural Studio HDRI Reflection Softboxes (Zero external network assets) */}
          <Environment resolution={256} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={isLight ? 2.4 : 3.2}
                position={[0, 5, -2]}
                scale={[10, 3, 1]}
                color="#FFFFFF"
              />
              <Lightformer
                form="ring"
                intensity={2.2}
                position={[-5, 2, 2]}
                rotation={[0, Math.PI / 2, 0]}
                scale={6}
                color={scene3D.emissiveColor}
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                position={[6, -2, 3]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[8, 4, 1]}
                color={scene3D.rimLightColor}
              />
            </group>
          </Environment>

          <ProceduralSculpture
            config={scene3D}
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            compact={compact}
          />

          {!reducedMotion && (
            <Sparkles
              count={compact ? 26 : 56}
              scale={compact ? 5.2 : 8.5}
              size={compact ? 1.8 : 2.2}
              speed={0.35}
              opacity={isLight ? 0.45 : 0.65}
              color={scene3D.particleColor}
            />
          )}

          {!compact && (
            <ContactShadows
              position={[0, -2.15, 0]}
              opacity={isLight ? 0.25 : 0.35}
              scale={9}
              blur={2.8}
              far={4.5}
              color={isLight ? '#142620' : '#000000'}
            />
          )}

          <ScrollytellingCameraRig
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            compact={compact}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
