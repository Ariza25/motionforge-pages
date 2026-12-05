import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import { Smartphone3D } from '@/components/three/Smartphone3D';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

interface CameraRigProps {
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * 4-Act Apple Keynote Camera Choreography synced smoothly to scroll progress (0 -> 1):
 * - Act I   (0.00 - 0.25): Dramatic frontal hero approach
 * - Act II  (0.25 - 0.52): Glides right (frames 3D Pro camera array on left for right-aligned copy)
 * - Act III (0.52 - 0.78): Sweeps left & elevated for Apple-style 5-layer Exploded View inspection
 * - Act IV  (0.78 - 1.00): Pulls back to sleek reassembled centered showcase
 */
function ScrollytellingCameraRig({ progressRef, reducedMotion }: CameraRigProps) {
  const { camera, size } = useThree();
  const smoothed = useRef(0);
  const targetPos = useRef(new THREE.Vector3(0, 0, 5.4));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    smoothed.current = THREE.MathUtils.damp(
      smoothed.current,
      progressRef.current,
      4.5,
      delta
    );
    const p = smoothed.current;
    const isMobile = size.width < 768;
    const xAmp = isMobile ? 0.28 : 1.0;
    const zBase = isMobile ? 6.8 : 5.35;

    if (p < 0.28) {
      const t = p / 0.28;
      targetPos.current.set(
        THREE.MathUtils.lerp(0, 1.85 * xAmp, t),
        THREE.MathUtils.lerp(-0.1, 0.32, t),
        THREE.MathUtils.lerp(zBase, zBase - 0.45, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(0, 0.72 * xAmp, t), 0.1, 0);
    } else if (p < 0.56) {
      const t = (p - 0.28) / 0.28;
      targetPos.current.set(
        THREE.MathUtils.lerp(1.85 * xAmp, -1.9 * xAmp, t),
        THREE.MathUtils.lerp(0.32, 0.55, t),
        THREE.MathUtils.lerp(zBase - 0.45, zBase + 0.35, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(0.72 * xAmp, -0.72 * xAmp, t), 0.05, 0);
    } else if (p < 0.8) {
      const t = (p - 0.56) / 0.24;
      targetPos.current.set(
        THREE.MathUtils.lerp(-1.9 * xAmp, -1.35 * xAmp, t),
        THREE.MathUtils.lerp(0.55, 0.3, t),
        THREE.MathUtils.lerp(zBase + 0.35, zBase + 0.55, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(-0.72 * xAmp, -0.45 * xAmp, t), 0, 0);
    } else {
      const t = Math.min(1, (p - 0.8) / 0.2);
      targetPos.current.set(
        THREE.MathUtils.lerp(-1.35 * xAmp, 0, t),
        THREE.MathUtils.lerp(0.3, 0.1, t),
        THREE.MathUtils.lerp(zBase + 0.55, zBase + 0.45, t)
      );
      targetLook.current.set(THREE.MathUtils.lerp(-0.45 * xAmp, 0, t), 0, 0);
    }

    const mouseX = reducedMotion ? 0 : state.pointer.x * 0.24;
    const mouseY = reducedMotion ? 0 : state.pointer.y * 0.14;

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
  activeFinish: DeviceFinishOption;
  progressRef: MutableRefObject<number>;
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
          camera={{ position: [0, 0, 5.35], fov: 38, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.22,
          }}
        >
          <ambientLight intensity={0.48} />
          <directionalLight position={[5, 6, 5]} intensity={2.2} color="#FFFFFF" />
          <directionalLight position={[-5, 3, -5]} intensity={1.8} color="#F5EFE6" />
          <pointLight position={[-4.5, -2.5, 3.5]} intensity={2.2} color={activeFinish.screenGlow} />
          <pointLight position={[4, -2, -3]} intensity={1.8} color={activeFinish.accentColor} />

          {/* Procedural Studio Photography Softboxes (Apple Keynote Reflections) */}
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
            reducedMotion={reducedMotion}
          />

          {!reducedMotion && (
            <Sparkles
              count={44}
              scale={8.5}
              size={2.0}
              speed={0.28}
              opacity={0.5}
              color={activeFinish.accentColor}
            />
          )}

          <ContactShadows
            position={[0, -2.25, 0]}
            opacity={0.42}
            scale={9}
            blur={2.8}
            far={4.5}
            color="#000000"
          />

          <ScrollytellingCameraRig
            progressRef={progressRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
