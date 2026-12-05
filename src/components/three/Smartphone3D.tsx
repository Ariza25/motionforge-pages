import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { DeviceFinishOption, Immersive3DConfig } from '@/types/siteConfig';

interface Smartphone3DProps {
  config: Immersive3DConfig;
  activeFinish: DeviceFinishOption;
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

function CustomGltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={1.35} />;
}

/**
 * Computes Exploded View factor (0 -> 1 -> 0) peaking cleanly during Act III (0.50 -> 0.78).
 */
function computeExplodeFactor(p: number): number {
  if (p < 0.42) return 0;
  if (p < 0.6) {
    const t = (p - 0.42) / 0.18;
    return t * t * (3 - 2 * t);
  }
  if (p < 0.76) return 1;
  const t = Math.min(1, (p - 0.76) / 0.18);
  const eased = t * t * (3 - 2 * t);
  return 1 - eased;
}

/**
 * Generates a crisp Apple-style OLED lockscreen texture dynamically on an offscreen canvas.
 */
function createOledScreenTexture(accentHex: string, glowHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1088;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep obsidian OLED base
    const bgGrad = ctx.createLinearGradient(0, 0, 512, 1088);
    bgGrad.addColorStop(0, '#040507');
    bgGrad.addColorStop(0.5, '#090B12');
    bgGrad.addColorStop(1, '#040507');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 1088);

    // Sculptural titanium luminous light waves (Apple wallpaper aesthetic)
    const orb1 = ctx.createRadialGradient(256, 480, 18, 256, 520, 320);
    orb1.addColorStop(0, glowHex);
    orb1.addColorStop(0.45, `${accentHex}66`);
    orb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 120, 512, 820);

    // Sweeping luminous titanium arcs
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(256, 610 + i * 32, 230 - i * 35, 360 - i * 48, 0.28 - i * 0.16, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? `${accentHex}BB` : `${glowHex}55`;
      ctx.lineWidth = 28 - i * 7;
      ctx.filter = `blur(${16 + i * 6}px)`;
      ctx.stroke();
    }
    ctx.restore();

    // Subtle glass vertical light sheen
    const sheen = ctx.createLinearGradient(0, 0, 512, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0.06)');
    sheen.addColorStop(0.25, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.75, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 1088);

    // Top status bar icons
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('5G', 48, 56);

    // Battery pill top-right
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(422, 39, 42, 20, 5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(426, 43, 32, 12, 3);
    ctx.fill();

    // Dynamic Island pill
    ctx.fillStyle = '#020203';
    ctx.beginPath();
    ctx.roundRect(184, 30, 144, 38, 19);
    ctx.fill();
    // Tiny front optical camera lens inside Dynamic Island
    ctx.fillStyle = '#182848';
    ctx.beginPath();
    ctx.arc(298, 49, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B82F6';
    ctx.beginPath();
    ctx.arc(296, 47, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Date & Flagship Lockscreen Clock
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    ctx.fillText('VÉRTICE MOBILE · PRO SERIES', 256, 152);

    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.font = '700 124px system-ui, -apple-system, sans-serif';
    ctx.fillText('10:09', 256, 272);

    // Minimalist widget badges
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(110, 314, 292, 46, 23);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('TITÂNIO GRAU 5 · 120Hz OLED', 256, 343);

    // Bottom glass action circles (Flashlight & Camera)
    [82, 430].forEach((cx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.arc(cx, 976, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Home indicator bar
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.roundRect(172, 1046, 168, 8, 4);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates an etched metallic Silicon SoC chip texture revealed during Act III Exploded View.
 */
function createChipTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0D0E12';
    ctx.fillRect(0, 0, 256, 256);

    // Micro gold traces
    ctx.strokeStyle = 'rgba(214, 173, 108, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 20; i < 240; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i, 12);
      ctx.lineTo(i, 42);
      ctx.moveTo(i, 214);
      ctx.lineTo(i, 244);
      ctx.moveTo(12, i);
      ctx.lineTo(42, i);
      ctx.moveTo(214, i);
      ctx.lineTo(244, i);
      ctx.stroke();
    }

    // Inner silicon die border
    ctx.strokeStyle = '#D8B57C';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, 168, 168);

    ctx.fillStyle = '#EBD2A8';
    ctx.textAlign = 'center';
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText('PRO', 128, 122);
    ctx.font = '600 18px monospace';
    ctx.fillStyle = '#C9A46B';
    ctx.fillText('3NM · NEURAL', 128, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CAMERA_LENS_POSITIONS: [number, number][] = [
  [0.19, 0.2],   // Main 48MP Fusion (top-left on back view)
  [0.19, -0.2],  // 48MP Ultra-Wide (bottom-left on back view)
  [-0.18, 0.0],  // 5x Tetraprism Telephoto (middle-right on back view)
];

export function Smartphone3D({
  config,
  activeFinish,
  progressRef,
  reducedMotion,
}: Smartphone3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontAssemblyRef = useRef<THREE.Group>(null);
  const internalsRef = useRef<THREE.Group>(null);
  const chipRef = useRef<THREE.Mesh>(null);
  const magsafeRef = useRef<THREE.Group>(null);
  const backGlassRef = useRef<THREE.Group>(null);
  const cameraModuleRef = useRef<THREE.Group>(null);
  const lensGroupRef = useRef<THREE.Group>(null);

  const frameMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const backMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const ringMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const smoothedProgress = useRef(0);
  const targetFrameColor = useMemo(() => new THREE.Color(activeFinish.frameColor), [activeFinish.frameColor]);
  const targetBackColor = useMemo(() => new THREE.Color(activeFinish.backColor), [activeFinish.backColor]);
  const targetRingColor = useMemo(() => new THREE.Color(activeFinish.accentColor), [activeFinish.accentColor]);

  const screenTexture = useMemo(
    () => createOledScreenTexture(activeFinish.accentColor, activeFinish.screenGlow),
    [activeFinish.accentColor, activeFinish.screenGlow]
  );

  const chipTexture = useMemo(() => createChipTexture(), []);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  useEffect(() => {
    return () => {
      chipTexture.dispose();
    };
  }, [chipTexture]);

  useFrame((state, delta) => {
    // Smoothly morph titanium finish colors in real time
    const colorSpeed = Math.min(1, delta * 6);
    frameMatRef.current?.color.lerp(targetFrameColor, colorSpeed);
    backMatRef.current?.color.lerp(targetBackColor, colorSpeed);
    ringMatRef.current?.color.lerp(targetRingColor, colorSpeed);

    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      progressRef.current,
      4.5,
      delta
    );
    const p = smoothedProgress.current;
    const explode = computeExplodeFactor(p);

    // 4-Act Smartphone Choreography:
    // Act I   (0.00 - 0.26): Hero 3/4 Front Display + Titanium Rail
    // Act II  (0.26 - 0.52): Silky 180° turn showcasing the Pro Triple-Camera Rear
    // Act III (0.52 - 0.78): Oblique 3/4 side profile for dramatic 5-layer Exploded View
    // Act IV  (0.78 - 1.00): Reassembled sleek 3/4 Rear/Camera showcase
    let targetRotY = -0.32;
    let targetRotX = 0.06;
    let targetRotZ = -0.05;

    if (p < 0.28) {
      const t = p / 0.28;
      targetRotY = THREE.MathUtils.lerp(-0.32, Math.PI - 0.34, t);
      targetRotX = THREE.MathUtils.lerp(0.06, 0.08, t);
      targetRotZ = THREE.MathUtils.lerp(-0.05, 0.06, t);
    } else if (p < 0.54) {
      const t = (p - 0.28) / 0.26;
      targetRotY = THREE.MathUtils.lerp(Math.PI - 0.34, Math.PI * 0.66, t);
      targetRotX = THREE.MathUtils.lerp(0.08, 0.14, t);
      targetRotZ = THREE.MathUtils.lerp(0.06, -0.08, t);
    } else if (p < 0.78) {
      const t = (p - 0.54) / 0.24;
      targetRotY = THREE.MathUtils.lerp(Math.PI * 0.66, Math.PI * 0.56, t);
      targetRotX = THREE.MathUtils.lerp(0.14, 0.1, t);
      targetRotZ = THREE.MathUtils.lerp(-0.08, -0.04, t);
    } else {
      const t = Math.min(1, (p - 0.78) / 0.22);
      targetRotY = THREE.MathUtils.lerp(Math.PI * 0.56, Math.PI + 0.36, t);
      targetRotX = THREE.MathUtils.lerp(0.1, 0.04, t);
      targetRotZ = THREE.MathUtils.lerp(-0.04, 0.04, t);
    }

    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY + pointerX * 0.32,
        4.4,
        delta
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX - pointerY * 0.18,
        4.4,
        delta
      );
      rootRef.current.rotation.z = THREE.MathUtils.damp(
        rootRef.current.rotation.z,
        targetRotZ,
        4.4,
        delta
      );
    }

    // Exploded View Layer Offsets along Phone Z Axis
    if (frontAssemblyRef.current) {
      frontAssemblyRef.current.position.z = THREE.MathUtils.damp(
        frontAssemblyRef.current.position.z,
        0.082 + explode * 0.88,
        5.5,
        delta
      );
    }

    if (internalsRef.current) {
      internalsRef.current.visible = explode > 0.02;
    }

    if (chipRef.current) {
      chipRef.current.position.z = THREE.MathUtils.damp(
        chipRef.current.position.z,
        explode * 0.32,
        5.5,
        delta
      );
      const t = reducedMotion ? 0 : state.clock.elapsedTime;
      chipRef.current.scale.setScalar(1 + explode * 0.12 + Math.sin(t * 2.5) * 0.02 * explode);
    }

    if (magsafeRef.current) {
      magsafeRef.current.position.z = THREE.MathUtils.damp(
        magsafeRef.current.position.z,
        -explode * 0.32,
        5.5,
        delta
      );
    }

    if (backGlassRef.current) {
      backGlassRef.current.position.z = THREE.MathUtils.damp(
        backGlassRef.current.position.z,
        -0.082 - explode * 0.78,
        5.5,
        delta
      );
    }

    if (cameraModuleRef.current) {
      cameraModuleRef.current.position.z = THREE.MathUtils.damp(
        cameraModuleRef.current.position.z,
        -0.1 - explode * 0.96,
        5.5,
        delta
      );
    }

    if (lensGroupRef.current) {
      lensGroupRef.current.position.z = THREE.MathUtils.damp(
        lensGroupRef.current.position.z,
        -0.045 - explode * 0.28,
        5.5,
        delta
      );
    }
  });

  if (config.modelUrl) {
    return (
      <Float speed={reducedMotion ? 0 : 1.2} floatIntensity={reducedMotion ? 0 : 0.22}>
        <group ref={rootRef}>
          <Suspense fallback={null}>
            <CustomGltfModel url={config.modelUrl} />
          </Suspense>
        </group>
      </Float>
    );
  }

  return (
    <Float
      speed={reducedMotion ? 0 : 1.25}
      rotationIntensity={reducedMotion ? 0 : 0.09}
      floatIntensity={reducedMotion ? 0 : 0.24}
    >
      <group ref={rootRef} scale={1.06}>
        {/* LAYER 2 (CORE): Machined Grade-5 Aerospace Titanium Unibody Frame */}
        <group>
          <RoundedBox args={[1.56, 3.26, 0.165]} radius={0.21} smoothness={6}>
            <meshPhysicalMaterial
              ref={frameMatRef}
              color={activeFinish.frameColor}
              metalness={0.94}
              roughness={0.22}
              clearcoat={0.55}
              clearcoatRoughness={0.18}
            />
          </RoundedBox>

          {/* Left Rail Hardware Buttons (Action + Volume Up / Down) */}
          <RoundedBox args={[0.045, 0.18, 0.055]} radius={0.015} position={[-0.785, 0.88, 0]}>
            <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.045, 0.34, 0.055]} radius={0.015} position={[-0.785, 0.48, 0]}>
            <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.045, 0.34, 0.055]} radius={0.015} position={[-0.785, 0.05, 0]}>
            <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
          </RoundedBox>

          {/* Right Rail Buttons (Power + Camera Control Strip) */}
          <RoundedBox args={[0.045, 0.46, 0.055]} radius={0.015} position={[0.785, 0.42, 0]}>
            <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.03, 0.32, 0.05]} radius={0.012} position={[0.78, -0.58, 0]}>
            <meshStandardMaterial color="#18191D" metalness={0.6} roughness={0.3} />
          </RoundedBox>

          {/* Bottom USB-C Port Bezel */}
          <mesh position={[0, -1.628, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.032, 0.14, 8, 16]} />
            <meshStandardMaterial color="#0A0A0C" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>

        {/* LAYER 1 (FRONT +Z): Ceramic Shield Glass + Glowing OLED Edge-to-Edge Screen */}
        <group ref={frontAssemblyRef} position={[0, 0, 0.082]}>
          {/* Glossy Black OLED Glass Bezel */}
          <RoundedBox args={[1.48, 3.18, 0.022]} radius={0.18} smoothness={6}>
            <meshPhysicalMaterial
              color="#050507"
              metalness={0.1}
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.04}
            />
          </RoundedBox>

          {/* Live Illuminated OLED Screen Surface */}
          <mesh position={[0, 0, 0.013]}>
            <planeGeometry args={[1.38, 3.04]} />
            <meshStandardMaterial
              map={screenTexture}
              emissiveMap={screenTexture}
              emissive="#FFFFFF"
              emissiveIntensity={0.82}
              roughness={0.12}
              metalness={0.05}
            />
          </mesh>

          {/* Subtle Ceramic Shield Specular Reflection Layer */}
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[1.42, 3.08]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.06}
              roughness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.03}
            />
          </mesh>
        </group>

        {/* LAYER 3 (INTERNAL ARCHITECTURE — REVEALED IN ACT III EXPLODED VIEW) */}
        <group ref={internalsRef} visible={false}>
          {/* High-Density Graphite Battery Block */}
          <RoundedBox args={[0.92, 1.56, 0.05]} radius={0.04} position={[-0.16, -0.34, 0]}>
            <meshStandardMaterial color="#171920" metalness={0.45} roughness={0.35} />
          </RoundedBox>

          {/* Flagship 3nm Silicon Processor Chip */}
          <mesh ref={chipRef} position={[0.24, 0.52, 0.05]}>
            <boxGeometry args={[0.56, 0.56, 0.045]} />
            <meshStandardMaterial
              map={chipTexture}
              emissive="#D8B57C"
              emissiveMap={chipTexture}
              emissiveIntensity={0.75}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>

          {/* MagSafe Copper Wireless Charging Coil + Alignment Bar */}
          <group ref={magsafeRef} position={[0, -0.1, -0.05]}>
            <mesh>
              <torusGeometry args={[0.48, 0.052, 18, 64]} />
              <meshStandardMaterial
                color="#D68A4C"
                emissive="#B86B2F"
                emissiveIntensity={0.45}
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>
            <mesh position={[0, -0.72, 0]}>
              <boxGeometry args={[0.08, 0.24, 0.03]} />
              <meshStandardMaterial color="#D68A4C" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* LAYER 4 (REAR -Z): Frosted Matte Textured Glass Backplate */}
        <group ref={backGlassRef} position={[0, 0, -0.082]}>
          <RoundedBox args={[1.48, 3.18, 0.022]} radius={0.18} smoothness={6}>
            <meshPhysicalMaterial
              ref={backMatRef}
              color={activeFinish.backColor}
              metalness={0.18}
              roughness={0.38}
              clearcoat={0.32}
              clearcoatRoughness={0.28}
            />
          </RoundedBox>

          {/* Minimalist Machined Center Emblem on Rear Glass */}
          <mesh position={[0, 0.05, -0.014]} rotation={[0, Math.PI, 0]}>
            <ringGeometry args={[0.13, 0.165, 32]} />
            <meshStandardMaterial
              color={activeFinish.accentColor}
              metalness={0.9}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* LAYER 5 (REAR PRO CAMERA SYSTEM -Z): Frosted Plateau + 3 Sapphire Lenses */}
        <group ref={cameraModuleRef} position={[0.32, 1.02, -0.1]}>
          {/* Raised Camera Glass Island */}
          <RoundedBox args={[0.76, 0.78, 0.048]} radius={0.15} smoothness={5}>
            <meshPhysicalMaterial
              color={activeFinish.backColor}
              metalness={0.28}
              roughness={0.2}
              clearcoat={0.9}
              clearcoatRoughness={0.08}
            />
          </RoundedBox>

          {/* True-Tone Warm LED Flash */}
          <mesh position={[-0.18, 0.24, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.014, 28]} />
            <meshStandardMaterial
              color="#FFF3D6"
              emissive="#FFE4AD"
              emissiveIntensity={0.65}
              roughness={0.2}
            />
          </mesh>

          {/* LiDAR Depth Scanner */}
          <mesh position={[-0.18, -0.23, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.014, 28]} />
            <meshStandardMaterial color="#0A0B0F" metalness={0.6} roughness={0.12} />
          </mesh>

          {/* Telescoping Pro Triple Sapphire Optical Lenses */}
          <group ref={lensGroupRef} position={[0, 0, -0.045]}>
            {CAMERA_LENS_POSITIONS.map(([lx, ly], idx) => (
              <group key={idx} position={[lx, ly, 0]}>
                {/* Machined Titanium Bezel Ring */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.165, 0.172, 0.065, 36]} />
                  <meshPhysicalMaterial
                    ref={idx === 0 ? ringMatRef : undefined}
                    color={activeFinish.accentColor}
                    metalness={0.96}
                    roughness={0.15}
                    clearcoat={0.8}
                  />
                </mesh>

                {/* Deep Anodized Optical Barrel */}
                <mesh position={[0, 0, -0.018]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.135, 0.135, 0.048, 32]} />
                  <meshStandardMaterial color="#06070A" metalness={0.7} roughness={0.2} />
                </mesh>

                {/* Sapphire Coated Optical Glass Element */}
                <mesh position={[0, 0, -0.041]} rotation={[0, Math.PI, 0]}>
                  <circleGeometry args={[0.118, 32]} />
                  <meshPhysicalMaterial
                    color="#0C172E"
                    metalness={0.2}
                    roughness={0.04}
                    clearcoat={1}
                    clearcoatRoughness={0.02}
                    iridescence={1}
                    iridescenceIOR={1.55}
                  />
                </mesh>

                {/* Inner Aperture Pupil */}
                <mesh position={[0, 0, -0.044]} rotation={[0, Math.PI, 0]}>
                  <circleGeometry args={[0.046, 24]} />
                  <meshStandardMaterial
                    color="#1E3A8A"
                    emissive="#1D4ED8"
                    emissiveIntensity={0.45}
                    roughness={0.1}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </Float>
  );
}
