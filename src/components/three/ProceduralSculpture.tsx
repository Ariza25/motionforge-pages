import { Suspense, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { Immersive3DConfig } from '@/types/siteConfig';

interface ProceduralSculptureProps {
  config: Immersive3DConfig;
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  compact?: boolean;
}

/**
 * Computes the Exploded View factor (0 -> 1 -> 0.12) across the 4-act scrollytelling arc.
 * Peaks cleanly during Act III (scroll 0.50 -> 0.78), just like Apple hardware launches.
 */
function computeExplodeFactor(p: number): number {
  if (p < 0.36) return 0;
  if (p < 0.62) {
    const t = (p - 0.36) / 0.26;
    return t * t * (3 - 2 * t); // smoothstep up
  }
  if (p < 0.78) return 1;
  const t = Math.min(1, (p - 0.78) / 0.22);
  const eased = t * t * (3 - 2 * t);
  return 1 - eased * 0.85; // smoothly reassembles into subtle poised finale
}

function CustomGltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={1.35} />;
}

/**
 * Archetype 1: Spatial Monolith (Apple Vision / Pro Hardware / Dark SaaS)
 * Machined titanium gimbal rings, refractive optical glass dome, luminous core & orbital nodes.
 */
function SpatialMonolith({
  config,
  explodeRef,
  reducedMotion,
}: {
  config: Immersive3DConfig;
  explodeRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const gimbalRingRef = useRef<THREE.Mesh>(null);
  const topCrownRef = useRef<THREE.Mesh>(null);
  const bottomBaseRef = useRef<THREE.Mesh>(null);
  const glassLensRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireCoreRef = useRef<THREE.Mesh>(null);
  const satellitesGroupRef = useRef<THREE.Group>(null);

  const satelliteAngles = useMemo(
    () => Array.from({ length: 8 }, (_, idx) => (idx / 8) * Math.PI * 2),
    []
  );

  useFrame((state, delta) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const ex = explodeRef.current;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.14;
      outerRingRef.current.rotation.x = Math.PI * 0.34 + ex * 0.32;
      outerRingRef.current.scale.setScalar(1 + ex * 0.16);
    }

    if (gimbalRingRef.current) {
      gimbalRingRef.current.rotation.y = -t * 0.22;
      gimbalRingRef.current.rotation.x = -Math.PI * 0.28 - ex * 0.45;
      gimbalRingRef.current.scale.setScalar(1 + ex * 0.24);
    }

    if (topCrownRef.current) {
      topCrownRef.current.position.y = THREE.MathUtils.damp(
        topCrownRef.current.position.y,
        0.58 + ex * 1.15,
        6,
        delta
      );
      topCrownRef.current.rotation.y = t * 0.2;
    }

    if (bottomBaseRef.current) {
      bottomBaseRef.current.position.y = THREE.MathUtils.damp(
        bottomBaseRef.current.position.y,
        -0.58 - ex * 1.15,
        6,
        delta
      );
      bottomBaseRef.current.rotation.y = -t * 0.2;
    }

    if (glassLensRef.current) {
      const targetScale = 1 + ex * 0.28;
      glassLensRef.current.scale.setScalar(
        THREE.MathUtils.damp(glassLensRef.current.scale.x, targetScale, 5, delta)
      );
      glassLensRef.current.rotation.y = t * 0.12;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = t * (0.45 + ex * 0.65);
      coreRef.current.rotation.x = t * 0.25;
      const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 2.4) * 0.04;
      coreRef.current.scale.setScalar((0.68 + ex * 0.22) * pulse);
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.1 + ex * 1.8;
    }

    if (wireCoreRef.current) {
      wireCoreRef.current.rotation.y = -t * 0.35;
      wireCoreRef.current.rotation.z = t * 0.2;
      wireCoreRef.current.scale.setScalar(0.95 + ex * 0.42);
    }

    if (satellitesGroupRef.current) {
      satellitesGroupRef.current.rotation.y = t * 0.26;
      satellitesGroupRef.current.rotation.z = Math.sin(t * 0.4) * 0.12;
      const radius = 1.72 + ex * 0.92;
      satellitesGroupRef.current.children.forEach((child, idx) => {
        const angle = satelliteAngles[idx];
        child.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle * 2 + t * 0.8) * (0.14 + ex * 0.35),
          Math.sin(angle) * radius
        );
      });
    }
  });

  return (
    <group>
      {/* Inner Luminous Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color={config.emissiveColor}
          emissive={config.emissiveColor}
          emissiveIntensity={1.2}
          metalness={0.35}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>

      {/* Precision Geometric Wireframe Cage */}
      <mesh ref={wireCoreRef}>
        <octahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial
          color={config.emissiveColor}
          emissive={config.emissiveColor}
          emissiveIntensity={0.65}
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Optical Refractive Glass Shell */}
      <mesh ref={glassLensRef}>
        <sphereGeometry args={[1.06, 48, 48]} />
        <meshPhysicalMaterial
          color={config.secondaryColor}
          roughness={0.06}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.05}
          iridescence={0.85}
          iridescenceIOR={1.35}
          transparent
          opacity={0.34}
        />
      </mesh>

      {/* Outer Machined Titanium Ring */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[1.48, 0.085, 32, 96]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={config.metalness}
          roughness={config.roughness}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Secondary Tilted Gimbal Ring */}
      <mesh ref={gimbalRingRef}>
        <torusGeometry args={[1.24, 0.042, 24, 96]} />
        <meshStandardMaterial
          color={config.emissiveColor}
          emissive={config.emissiveColor}
          emissiveIntensity={0.55}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Upper Explodable Crown Ring */}
      <mesh ref={topCrownRef} position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.055, 24, 72]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={0.95}
          roughness={0.14}
          clearcoat={1}
        />
      </mesh>

      {/* Lower Explodable Base Ring */}
      <mesh ref={bottomBaseRef} position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.055, 24, 72]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={0.95}
          roughness={0.14}
          clearcoat={1}
        />
      </mesh>

      {/* Precision Satellite Detent Nodes */}
      <group ref={satellitesGroupRef}>
        {satelliteAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.72, 0, Math.sin(angle) * 1.72]}
          >
            <octahedronGeometry args={[idx % 2 === 0 ? 0.085 : 0.055, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? config.emissiveColor : config.secondaryColor}
              emissive={idx % 2 === 0 ? config.emissiveColor : '#000000'}
              emissiveIntensity={idx % 2 === 0 ? 1.4 : 0}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Archetype 2: Botanical Prism (Light Luxury Editorial / Clinics / Beauty / High-Ticket)
 * Faceted crystal prisms, champagne gold architectural halos & pearl satellites.
 */
function BotanicalPrism({
  config,
  explodeRef,
  reducedMotion,
}: {
  config: Immersive3DConfig;
  explodeRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const upperPrismRef = useRef<THREE.Mesh>(null);
  const lowerPrismRef = useRef<THREE.Mesh>(null);
  const coreGemRef = useRef<THREE.Mesh>(null);
  const haloOneRef = useRef<THREE.Mesh>(null);
  const haloTwoRef = useRef<THREE.Mesh>(null);
  const pearlsRef = useRef<THREE.Group>(null);

  const pearlAngles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2),
    []
  );

  useFrame((state, delta) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const ex = explodeRef.current;

    if (upperPrismRef.current) {
      upperPrismRef.current.position.y = THREE.MathUtils.damp(
        upperPrismRef.current.position.y,
        0.54 + ex * 0.95,
        5,
        delta
      );
      upperPrismRef.current.rotation.y = t * 0.18;
    }

    if (lowerPrismRef.current) {
      lowerPrismRef.current.position.y = THREE.MathUtils.damp(
        lowerPrismRef.current.position.y,
        -0.54 - ex * 0.95,
        5,
        delta
      );
      lowerPrismRef.current.rotation.y = -t * 0.18;
    }

    if (coreGemRef.current) {
      coreGemRef.current.rotation.y = t * 0.35;
      coreGemRef.current.rotation.z = Math.sin(t * 0.6) * 0.2;
      coreGemRef.current.scale.setScalar(0.62 + ex * 0.25);
    }

    if (haloOneRef.current) {
      haloOneRef.current.rotation.x = Math.PI * 0.38 + ex * 0.3;
      haloOneRef.current.rotation.z = t * 0.14;
      haloOneRef.current.scale.setScalar(1 + ex * 0.22);
    }

    if (haloTwoRef.current) {
      haloTwoRef.current.rotation.x = -Math.PI * 0.35 - ex * 0.25;
      haloTwoRef.current.rotation.y = t * 0.16;
      haloTwoRef.current.scale.setScalar(1 + ex * 0.3);
    }

    if (pearlsRef.current) {
      pearlsRef.current.rotation.y = -t * 0.15;
      const r = 1.65 + ex * 0.65;
      pearlsRef.current.children.forEach((child, idx) => {
        const a = pearlAngles[idx];
        child.position.set(
          Math.cos(a) * r,
          Math.sin(a * 3 + t * 0.7) * (0.28 + ex * 0.35),
          Math.sin(a) * r
        );
      });
    }
  });

  return (
    <group>
      {/* Golden Luminous Core */}
      <mesh ref={coreGemRef}>
        <octahedronGeometry args={[0.68, 0]} />
        <meshPhysicalMaterial
          color={config.emissiveColor}
          emissive={config.emissiveColor}
          emissiveIntensity={0.65}
          metalness={0.85}
          roughness={0.14}
          clearcoat={1}
        />
      </mesh>

      {/* Upper Sculpted Botanical Crystal */}
      <mesh ref={upperPrismRef} position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.38, 0.88, 0.85, 8]} />
        <meshPhysicalMaterial
          color={config.secondaryColor}
          metalness={0.08}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          iridescence={0.65}
          transparent
          opacity={0.58}
        />
      </mesh>

      {/* Lower Sculpted Crystal Base */}
      <mesh ref={lowerPrismRef} position={[0, -0.54, 0]}>
        <cylinderGeometry args={[0.88, 0.38, 0.85, 8]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={0.65}
          roughness={0.2}
          clearcoat={0.9}
        />
      </mesh>

      {/* Champagne Gold Architectural Halos */}
      <mesh ref={haloOneRef}>
        <torusGeometry args={[1.45, 0.035, 24, 96]} />
        <meshStandardMaterial
          color={config.emissiveColor}
          metalness={0.95}
          roughness={0.18}
        />
      </mesh>

      <mesh ref={haloTwoRef}>
        <torusGeometry args={[1.18, 0.025, 24, 96]} />
        <meshStandardMaterial
          color={config.primaryColor}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Floating Porcelain / Gold Spheres */}
      <group ref={pearlsRef}>
        {pearlAngles.map((a, idx) => (
          <mesh key={idx} position={[Math.cos(a) * 1.65, 0, Math.sin(a) * 1.65]}>
            <sphereGeometry args={[idx % 2 === 0 ? 0.095 : 0.065, 24, 24]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? config.emissiveColor : '#FFFFFF'}
              metalness={idx % 2 === 0 ? 0.9 : 0.15}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Archetype 3: Architect Cube (Mini-Site / Creative Direction / Architecture)
 * Cantilevered sculptural planes with luminous vermilion structural core.
 */
function ArchitectCube({
  config,
  explodeRef,
  reducedMotion,
}: {
  config: Immersive3DConfig;
  explodeRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const slabTopRef = useRef<THREE.Mesh>(null);
  const slabMidRef = useRef<THREE.Mesh>(null);
  const slabLowRef = useRef<THREE.Mesh>(null);
  const corePillarRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const ex = explodeRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.24;
      groupRef.current.rotation.x = 0.28 + Math.sin(t * 0.5) * 0.06;
    }
    if (slabTopRef.current) {
      slabTopRef.current.position.y = THREE.MathUtils.damp(
        slabTopRef.current.position.y,
        0.72 + ex * 0.65,
        6,
        delta
      );
    }
    if (slabMidRef.current) {
      slabMidRef.current.position.x = THREE.MathUtils.damp(
        slabMidRef.current.position.x,
        0.34 + ex * 0.45,
        6,
        delta
      );
    }
    if (slabLowRef.current) {
      slabLowRef.current.position.y = THREE.MathUtils.damp(
        slabLowRef.current.position.y,
        -0.72 - ex * 0.65,
        6,
        delta
      );
    }
    if (corePillarRef.current) {
      corePillarRef.current.rotation.y = -t * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={corePillarRef}>
        <boxGeometry args={[0.48, 1.55, 0.48]} />
        <meshStandardMaterial
          color={config.emissiveColor}
          emissive={config.emissiveColor}
          emissiveIntensity={1.2}
          metalness={0.4}
          roughness={0.22}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={slabTopRef} position={[-0.22, 0.72, 0.16]}>
        <boxGeometry args={[1.65, 0.22, 1.15]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={0.85}
          roughness={0.18}
          clearcoat={0.9}
        />
      </mesh>
      <mesh ref={slabMidRef} position={[0.34, 0, -0.18]}>
        <boxGeometry args={[1.5, 0.22, 1.25]} />
        <meshPhysicalMaterial
          color={config.secondaryColor}
          metalness={0.18}
          roughness={0.08}
          clearcoat={1}
          transparent
          opacity={0.62}
        />
      </mesh>
      <mesh ref={slabLowRef} position={[0.12, -0.72, 0.1]}>
        <boxGeometry args={[1.72, 0.22, 1.18]} />
        <meshPhysicalMaterial
          color={config.primaryColor}
          metalness={0.85}
          roughness={0.18}
          clearcoat={0.9}
        />
      </mesh>
    </group>
  );
}

export function ProceduralSculpture({
  config,
  progressRef,
  reducedMotion,
  compact = false,
}: ProceduralSculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const smoothedProgress = useRef(0);
  const explodeRef = useRef(0);

  useFrame((state, delta) => {
    // Smooth damping toward live scroll progress (zero React re-renders)
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      progressRef.current,
      4.5,
      delta
    );
    const p = smoothedProgress.current;
    explodeRef.current = compact ? 0.15 : computeExplodeFactor(p);

    if (!rootRef.current) return;

    // Choreograph overall 3D sculpture rotation + gentle pointer reactivity
    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;

    const targetRotY = p * Math.PI * 2.25 + pointerX * 0.35;
    const targetRotX = Math.sin(p * Math.PI * 1.5) * 0.28 - pointerY * 0.22;

    rootRef.current.rotation.y = THREE.MathUtils.damp(
      rootRef.current.rotation.y,
      targetRotY,
      4.2,
      delta
    );
    rootRef.current.rotation.x = THREE.MathUtils.damp(
      rootRef.current.rotation.x,
      targetRotX,
      4.2,
      delta
    );
  });

  const renderArchetype = () => {
    if (config.modelUrl) {
      return (
        <Suspense fallback={null}>
          <CustomGltfModel url={config.modelUrl} />
        </Suspense>
      );
    }

    switch (config.archetype) {
      case 'botanical-prism':
        return (
          <BotanicalPrism
            config={config}
            explodeRef={explodeRef}
            reducedMotion={reducedMotion}
          />
        );
      case 'architect-cube':
        return (
          <ArchitectCube
            config={config}
            explodeRef={explodeRef}
            reducedMotion={reducedMotion}
          />
        );
      case 'spatial-monolith':
      default:
        return (
          <SpatialMonolith
            config={config}
            explodeRef={explodeRef}
            reducedMotion={reducedMotion}
          />
        );
    }
  };

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.18}
      floatIntensity={reducedMotion ? 0 : 0.35}
    >
      <group ref={rootRef} scale={compact ? 0.92 : 1.06}>
        {renderArchetype()}
      </group>
    </Float>
  );
}
