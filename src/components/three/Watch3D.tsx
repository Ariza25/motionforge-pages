import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { ViewOverrideMode } from '@/components/three/Smartphone3D';
import type { DeviceFinishOption, Immersive3DConfig } from '@/types/siteConfig';

interface Watch3DProps {
  config: Immersive3DConfig;
  activeFinish: DeviceFinishOption;
  progressRef: MutableRefObject<number>;
  viewOverride: ViewOverrideMode;
  reducedMotion: boolean;
}

function CustomGltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={1.3} />;
}

function computeExplodeFactor(p: number): number {
  if (p < 0.48) return 0;
  if (p < 0.6) {
    const t = (p - 0.48) / 0.12;
    return t * t * (3 - 2 * t);
  }
  if (p < 0.74) return 1;
  const t = Math.min(1, (p - 0.74) / 0.12);
  const eased = t * t * (3 - 2 * t);
  return 1 - eased;
}

/**
 * Generates a high-DPI Swiss Sunburst Guilloché Chronograph Dial texture.
 */
function createWatchDialTexture(dialHex: string, accentHex: string): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep radial sunburst base
    const radial = ctx.createRadialGradient(cx, cy, 24, cx, cy, 500);
    radial.addColorStop(0, dialHex);
    radial.addColorStop(0.68, dialHex);
    radial.addColorStop(1, '#040507');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, size, size);

    // Subtle conic sunburst highlight rays
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 72; i++) {
      ctx.rotate((Math.PI * 2) / 72);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -490);
      ctx.lineTo(10, -490);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Fine concentric guilloché circles
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1.5;
    for (let r = 80; r <= 440; r += 26) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer minute track
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = isHour ? accentHex : 'rgba(255,255,255,0.42)';
      if (isHour) {
        // Faceted baton hour marker
        ctx.fillRect(i === 0 ? -12 : -7, -455, i === 0 ? 24 : 14, 62);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(i === 0 ? -4 : -2.5, -445, i === 0 ? 8 : 5, 42);
      } else {
        ctx.fillRect(-1.5, -458, 3, 18);
      }
      ctx.restore();
    }
    ctx.restore();

    // 3 Recessed Chronograph Subdials (3h, 6h, 9h)
    const subdials = [
      { x: cx + 195, y: cy, label: '30' },
      { x: cx - 195, y: cy, label: '60' },
      { x: cx, y: cy + 195, label: '12' },
    ];
    subdials.forEach((sub) => {
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.arc(sub.x, sub.y, 108, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${accentHex}99`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sub.x, sub.y, 108, 0, Math.PI * 2);
      ctx.stroke();

      // Subdial micro ticks
      ctx.save();
      ctx.translate(sub.x, sub.y);
      for (let t = 0; t < 12; t++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.fillStyle = t % 3 === 0 ? accentHex : 'rgba(255,255,255,0.45)';
        ctx.fillRect(-2, -96, 4, t % 3 === 0 ? 16 : 9);
      }
      // Small subdial hand
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-2.5, -72, 5, 72);
      ctx.restore();
    });

    // Swiss Horology Dial Typography
    ctx.textAlign = 'center';
    ctx.fillStyle = accentHex;
    ctx.font = '600 34px Georgia, serif';
    ctx.fillText('MAISON KRONOS', cx, cy - 175);

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('G E N È V E', cx, cy - 138);

    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.font = '500 16px monospace';
    ctx.fillText('CALIBRE K-09 · AUTOMATIC', cx, cy + 340);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural metallic toothed cogwheel for the internal mechanical movement.
 */
function MechanicalGear({
  radius,
  teeth,
  color,
  position,
  speed,
  reducedMotion,
}: {
  radius: number;
  teeth: number;
  color: string;
  position: [number, number, number];
  speed: number;
  reducedMotion: boolean;
}) {
  const gearRef = useRef<THREE.Group>(null);
  const toothAngles = useMemo(
    () => Array.from({ length: teeth }, (_, i) => (i / teeth) * Math.PI * 2),
    [teeth]
  );

  useFrame((_, delta) => {
    if (!reducedMotion && gearRef.current) {
      gearRef.current.rotation.z += delta * speed;
    }
  });

  return (
    <group ref={gearRef} position={position}>
      {/* Outer Rim */}
      <mesh>
        <torusGeometry args={[radius * 0.78, radius * 0.14, 12, 32]} />
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.22} />
      </mesh>
      {/* Inner Hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, 0.05, 20]} />
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.2} />
      </mesh>
      {/* 4 Spokes */}
      {[0, Math.PI / 2].map((rot, idx) => (
        <mesh key={idx} rotation={[0, 0, rot]}>
          <boxGeometry args={[radius * 1.48, radius * 0.11, 0.03]} />
          <meshStandardMaterial color={color} metalness={0.92} roughness={0.22} />
        </mesh>
      ))}
      {/* Gear Teeth */}
      {toothAngles.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}
          rotation={[0, 0, a]}
        >
          <boxGeometry args={[radius * 0.22, radius * 0.11, 0.038]} />
          <meshStandardMaterial color={color} metalness={0.95} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

const STRAP_LINKS = [0, 1, 2, 3];
const BEZEL_FLUTES = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);

export function Watch3D({
  config,
  activeFinish,
  progressRef,
  viewOverride,
  reducedMotion,
}: Watch3DProps) {
  const { viewport, size } = useThree();
  const stageGroupRef = useRef<THREE.Group>(null);
  const rootRef = useRef<THREE.Group>(null);

  const bezelCrystalRef = useRef<THREE.Group>(null);
  const dialHandsRef = useRef<THREE.Group>(null);
  const movementRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);
  const casebackRef = useRef<THREE.Group>(null);
  const secondsHandRef = useRef<THREE.Group>(null);
  const balanceWheelRef = useRef<THREE.Group>(null);

  const caseMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const bezelMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const strapMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const smoothedProgress = useRef(0);
  const smoothedExplode = useRef(0);

  const targetFrameColor = useMemo(() => new THREE.Color(activeFinish.frameColor), [activeFinish.frameColor]);
  const targetAccentColor = useMemo(() => new THREE.Color(activeFinish.accentColor), [activeFinish.accentColor]);

  const dialTexture = useMemo(
    () => createWatchDialTexture(activeFinish.backColor, activeFinish.accentColor),
    [activeFinish.backColor, activeFinish.accentColor]
  );

  useEffect(() => () => dialTexture.dispose(), [dialTexture]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const colorSpeed = Math.min(1, delta * 6);
    caseMatRef.current?.color.lerp(targetFrameColor, colorSpeed);
    bezelMatRef.current?.color.lerp(targetAccentColor, colorSpeed);
    strapMatRef.current?.color.lerp(targetFrameColor, colorSpeed);

    // Live sweeping automatic seconds hand & oscillating tourbillon balance wheel
    if (!reducedMotion) {
      if (secondsHandRef.current) {
        secondsHandRef.current.rotation.z = -t * 0.42;
      }
      if (balanceWheelRef.current) {
        balanceWheelRef.current.rotation.z = Math.sin(t * 9) * 0.75;
      }
      if (rotorRef.current) {
        rotorRef.current.rotation.z = Math.sin(t * 0.85) * 1.15 - 0.5;
      }
    }

    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      progressRef.current,
      4.8,
      delta
    );
    const p = smoothedProgress.current;
    const isMobile = size.width < 1024;
    const sideOffset = Math.min(1.98, viewport.width * 0.245);

    // 4-Act Non-Overlapping Spatial Zoning (matches ScrollytellingStage alternating text!)
    let targetX = isMobile ? 0 : sideOffset;
    let targetY = isMobile ? viewport.height * 0.19 : 0.03;
    let targetScale = isMobile ? 0.52 : 0.8;
    let targetRotY = -0.32;
    let targetRotX = 0.08;
    let targetRotZ = -0.05;

    if (p < 0.22) {
      targetX = isMobile ? 0 : sideOffset;
      targetRotY = -0.32;
      targetRotX = 0.08;
      targetRotZ = -0.05;
    } else if (p < 0.32) {
      const u = (p - 0.22) / 0.1;
      const s = u * u * (3 - 2 * u);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(sideOffset, -sideOffset, s);
      targetRotY = THREE.MathUtils.lerp(-0.32, Math.PI - 0.3, s);
      targetRotX = THREE.MathUtils.lerp(0.08, 0.1, s);
      targetRotZ = THREE.MathUtils.lerp(-0.05, 0.04, s);
    } else if (p < 0.48) {
      // Act 2: Rear Exhibition Sapphire Caseback & Spinning 22k Gold Rotor
      targetX = isMobile ? 0 : -sideOffset;
      targetRotY = Math.PI - 0.3;
      targetRotX = 0.1;
      targetRotZ = 0.04;
    } else if (p < 0.58) {
      const u = (p - 0.48) / 0.1;
      const s = u * u * (3 - 2 * u);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(-sideOffset, sideOffset * 0.94, s);
      targetRotY = THREE.MathUtils.lerp(Math.PI - 0.3, Math.PI * 0.36, s);
      targetRotX = THREE.MathUtils.lerp(0.1, 0.16, s);
      targetRotZ = THREE.MathUtils.lerp(0.04, -0.06, s);
      targetScale = isMobile ? 0.46 : 0.72;
    } else if (p < 0.74) {
      // Act 3: 5-Layer Horology Exploded View showing gears & ruby balance wheel
      targetX = isMobile ? 0 : sideOffset * 0.94;
      targetRotY = Math.PI * 0.34;
      targetRotX = 0.15;
      targetRotZ = -0.05;
      targetScale = isMobile ? 0.46 : 0.72;
    } else if (p < 0.84) {
      const u = (p - 0.74) / 0.1;
      const s = u * u * (3 - 2 * u);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(sideOffset * 0.94, -sideOffset, s);
      targetRotY = THREE.MathUtils.lerp(Math.PI * 0.34, 0.34, s);
      targetRotX = THREE.MathUtils.lerp(0.15, 0.06, s);
      targetRotZ = THREE.MathUtils.lerp(-0.05, 0.04, s);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.46 : 0.72, isMobile ? 0.52 : 0.8, s);
    } else {
      // Act 4: Reassembled Collector Hero Showcase
      targetX = isMobile ? 0 : -sideOffset;
      targetRotY = 0.34;
      targetRotX = 0.06;
      targetRotZ = 0.04;
    }

    const rawExplode = viewOverride === 'exploded' ? 1 : computeExplodeFactor(p);
    if (viewOverride === 'exploded') {
      targetRotY = targetX >= 0 ? -0.68 : 0.68;
      targetRotX = 0.16;
      targetScale = isMobile ? 0.46 : 0.72;
    }

    smoothedExplode.current = THREE.MathUtils.damp(
      smoothedExplode.current,
      rawExplode,
      5.5,
      delta
    );
    const ex = smoothedExplode.current;

    if (stageGroupRef.current) {
      stageGroupRef.current.position.x = THREE.MathUtils.damp(
        stageGroupRef.current.position.x,
        targetX,
        4.5,
        delta
      );
      stageGroupRef.current.position.y = THREE.MathUtils.damp(
        stageGroupRef.current.position.y,
        targetY,
        4.5,
        delta
      );
      const nextScale = THREE.MathUtils.damp(
        stageGroupRef.current.scale.x,
        targetScale,
        4.5,
        delta
      );
      stageGroupRef.current.scale.setScalar(nextScale);
    }

    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY + pointerX * 0.25,
        4.6,
        delta
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX - pointerY * 0.14,
        4.6,
        delta
      );
      rootRef.current.rotation.z = THREE.MathUtils.damp(
        rootRef.current.rotation.z,
        targetRotZ,
        4.6,
        delta
      );
    }

    // 5-Layer Horology Exploded View Offsets along Z Axis
    if (bezelCrystalRef.current) {
      bezelCrystalRef.current.position.z = 0.13 + ex * 0.92;
    }
    if (dialHandsRef.current) {
      dialHandsRef.current.position.z = 0.085 + ex * 0.46;
    }
    if (movementRef.current) {
      movementRef.current.position.z = -0.02;
    }
    if (rotorRef.current) {
      rotorRef.current.position.z = -0.095 - ex * 0.48;
    }
    if (casebackRef.current) {
      casebackRef.current.position.z = -0.135 - ex * 0.92;
    }
  });

  if (config.modelUrl) {
    return (
      <group ref={stageGroupRef}>
        <Float speed={reducedMotion ? 0 : 1.15} floatIntensity={reducedMotion ? 0 : 0.16}>
          <group ref={rootRef}>
            <Suspense fallback={null}>
              <CustomGltfModel url={config.modelUrl} />
            </Suspense>
          </group>
        </Float>
      </group>
    );
  }

  return (
    <group ref={stageGroupRef}>
      <Float
        speed={reducedMotion ? 0 : 1.15}
        rotationIntensity={reducedMotion ? 0 : 0.06}
        floatIntensity={reducedMotion ? 0 : 0.16}
      >
        <group ref={rootRef}>
          {/* CORE BODY: Machined Watch Case, Lugs, Crown, Chronograph Pushers & Articulated Bracelet */}
          <group>
            {/* Hollow Outer Case Barrel */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.04, 1.04, 0.25, 64, 1, true]} />
              <meshPhysicalMaterial
                ref={caseMatRef}
                color={activeFinish.frameColor}
                metalness={0.95}
                roughness={0.18}
                clearcoat={0.75}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Case Edge Chamfers */}
            <mesh position={[0, 0, 0.11]}>
              <torusGeometry args={[1.01, 0.04, 16, 64]} />
              <meshPhysicalMaterial
                color={activeFinish.frameColor}
                metalness={0.96}
                roughness={0.14}
                clearcoat={0.8}
              />
            </mesh>
            <mesh position={[0, 0, -0.11]}>
              <torusGeometry args={[1.01, 0.04, 16, 64]} />
              <meshPhysicalMaterial
                color={activeFinish.frameColor}
                metalness={0.96}
                roughness={0.16}
              />
            </mesh>

            {/* Fluted Winding Crown (3 o'clock) */}
            <group position={[1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.135, 0.135, 0.16, 24]} />
                <meshPhysicalMaterial
                  color={activeFinish.accentColor}
                  metalness={0.96}
                  roughness={0.16}
                  clearcoat={0.85}
                />
              </mesh>
            </group>

            {/* Chronograph Pushers (2 o'clock & 4 o'clock) */}
            {[0.48, -0.48].map((angle, idx) => (
              <group
                key={idx}
                position={[Math.cos(angle) * 1.11, Math.sin(angle) * 1.11, 0]}
                rotation={[0, 0, angle - Math.PI / 2]}
              >
                <mesh>
                  <cylinderGeometry args={[0.075, 0.065, 0.15, 20]} />
                  <meshPhysicalMaterial
                    color={activeFinish.frameColor}
                    metalness={0.95}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}

            {/* 4 Sculpted Tapered Lugs */}
            {[
              [-0.46, 0.98],
              [0.46, 0.98],
              [-0.46, -0.98],
              [0.46, -0.98],
            ].map(([lx, ly], idx) => (
              <RoundedBox
                key={idx}
                args={[0.2, 0.44, 0.19]}
                radius={0.05}
                position={[lx, ly, -0.02]}
                rotation={[ly > 0 ? 0.18 : -0.18, 0, lx > 0 ? -0.12 : 0.12]}
              >
                <meshPhysicalMaterial
                  color={activeFinish.frameColor}
                  metalness={0.95}
                  roughness={0.18}
                  clearcoat={0.7}
                />
              </RoundedBox>
            ))}

            {/* Articulated Luxury Bracelet Links (Upper & Lower curving gently back) */}
            {[1, -1].map((dir) =>
              STRAP_LINKS.map((step) => {
                const y = dir * (1.22 + step * 0.25);
                const z = -0.07 - step * step * 0.042;
                const tilt = dir * (0.14 + step * 0.1);
                const w = 0.84 - step * 0.035;
                return (
                  <group key={`${dir}-${step}`} position={[0, y, z]} rotation={[tilt, 0, 0]}>
                    {/* Side brushed links */}
                    <RoundedBox args={[w, 0.21, 0.085]} radius={0.025}>
                      <meshPhysicalMaterial
                        ref={dir === 1 && step === 0 ? strapMatRef : undefined}
                        color={activeFinish.frameColor}
                        metalness={0.93}
                        roughness={0.22}
                        clearcoat={0.6}
                      />
                    </RoundedBox>
                    {/* Polished center link strip */}
                    <RoundedBox args={[w * 0.34, 0.215, 0.095]} radius={0.02}>
                      <meshPhysicalMaterial
                        color={activeFinish.accentColor}
                        metalness={0.98}
                        roughness={0.12}
                        clearcoat={0.9}
                      />
                    </RoundedBox>
                  </group>
                );
              })
            )}
          </group>

          {/* LAYER 1 (+Z): Machined Fluted Bezel + Domed Sapphire Crystal */}
          <group ref={bezelCrystalRef} position={[0, 0, 0.13]}>
            {/* Main Polished Bezel Ring */}
            <mesh>
              <torusGeometry args={[0.96, 0.078, 24, 64]} />
              <meshPhysicalMaterial
                ref={bezelMatRef}
                color={activeFinish.accentColor}
                metalness={0.97}
                roughness={0.12}
                clearcoat={0.95}
              />
            </mesh>

            {/* Micro Fluted Bezel Indices */}
            {BEZEL_FLUTES.map((angle, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 0.96, Math.sin(angle) * 0.96, 0.045]}
                rotation={[0, 0, angle]}
              >
                <boxGeometry args={[0.07, 0.018, 0.02]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  metalness={0.95}
                  roughness={0.1}
                />
              </mesh>
            ))}

            {/* Anti-Reflective Sapphire Crystal Glass */}
            <mesh position={[0, 0, 0.035]}>
              <circleGeometry args={[0.91, 64]} />
              <meshPhysicalMaterial
                color="#E6F0FF"
                transparent
                opacity={0.14}
                roughness={0.03}
                metalness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.02}
                iridescence={0.85}
                iridescenceIOR={1.52}
              />
            </mesh>
          </group>

          {/* LAYER 2 (+Z): Sunburst Chronograph Dial + Live 3D Hands */}
          <group ref={dialHandsRef} position={[0, 0, 0.085]}>
            {/* Sunburst Dial Disc */}
            <mesh>
              <circleGeometry args={[0.92, 64]} />
              <meshStandardMaterial
                map={dialTexture}
                metalness={0.35}
                roughness={0.32}
              />
            </mesh>

            {/* 3D Dauphine Hour Hand (at 10h) */}
            <group position={[0, 0, 0.025]} rotation={[0, 0, 0.95]}>
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[0.055, 0.5, 0.015]} />
                <meshStandardMaterial
                  color={activeFinish.accentColor}
                  metalness={0.98}
                  roughness={0.12}
                />
              </mesh>
            </group>

            {/* 3D Dauphine Minute Hand (at 10 min) */}
            <group position={[0, 0, 0.038]} rotation={[0, 0, -1.04]}>
              <mesh position={[0, 0.34, 0]}>
                <boxGeometry args={[0.042, 0.72, 0.015]} />
                <meshStandardMaterial
                  color={activeFinish.accentColor}
                  metalness={0.98}
                  roughness={0.12}
                />
              </mesh>
            </group>

            {/* Live Sweeping Automatic Seconds Hand */}
            <group ref={secondsHandRef} position={[0, 0, 0.05]}>
              <mesh position={[0, 0.28, 0]}>
                <boxGeometry args={[0.014, 0.86, 0.01]} />
                <meshStandardMaterial
                  color="#E11D48"
                  emissive="#BE123C"
                  emissiveIntensity={0.65}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, -0.18, 0]}>
                <torusGeometry args={[0.042, 0.01, 10, 20]} />
                <meshStandardMaterial color="#E11D48" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>

            {/* Central Pinion Cap */}
            <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.03, 24]} />
              <meshStandardMaterial color={activeFinish.accentColor} metalness={0.98} roughness={0.1} />
            </mesh>
          </group>

          {/* LAYER 3 (CENTER): Live Animated Swiss Mechanical Calibre K-09 */}
          <group ref={movementRef} position={[0, 0, -0.02]}>
            {/* Rhodium Brushed Mainplate */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.88, 0.88, 0.05, 48]} />
              <meshStandardMaterial color="#181A20" metalness={0.85} roughness={0.28} />
            </mesh>

            {/* Interlocking Spinning Brass & Steel Cogwheels */}
            <MechanicalGear
              radius={0.36}
              teeth={18}
              color="#D8A47F"
              position={[-0.22, 0.22, 0.04]}
              speed={0.55}
              reducedMotion={reducedMotion}
            />
            <MechanicalGear
              radius={0.28}
              teeth={14}
              color="#CBD5E1"
              position={[0.3, 0.16, 0.045]}
              speed={-0.78}
              reducedMotion={reducedMotion}
            />
            <MechanicalGear
              radius={0.24}
              teeth={12}
              color="#E5C07B"
              position={[-0.26, -0.32, 0.04]}
              speed={-0.95}
              reducedMotion={reducedMotion}
            />

            {/* Live Oscillating Tourbillon Balance Wheel + Glowing Ruby Jewel */}
            <group ref={balanceWheelRef} position={[0.24, -0.28, 0.05]}>
              <mesh>
                <torusGeometry args={[0.25, 0.026, 14, 32]} />
                <meshStandardMaterial
                  color="#F3D299"
                  emissive="#B8894A"
                  emissiveIntensity={0.35}
                  metalness={0.96}
                  roughness={0.14}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[0.48, 0.028, 0.02]} />
                <meshStandardMaterial color="#F3D299" metalness={0.95} roughness={0.18} />
              </mesh>
              {/* Synthetic Ruby Bearing Jewel */}
              <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.065, 0.065, 0.03, 20]} />
                <meshStandardMaterial
                  color="#F43F5E"
                  emissive="#E11D48"
                  emissiveIntensity={1.5}
                  roughness={0.1}
                  toneMapped={false}
                />
              </mesh>
            </group>

            {/* Diagonal Golden Movement Bridge */}
            <mesh position={[0, 0, -0.035]} rotation={[0, 0, 0.45]}>
              <boxGeometry args={[1.45, 0.18, 0.028]} />
              <meshStandardMaterial color="#C8A26A" metalness={0.92} roughness={0.24} />
            </mesh>
          </group>

          {/* LAYER 4 (-Z): Skeletonized 22k Gold Automatic Oscillating Rotor */}
          <group ref={rotorRef} position={[0, 0, -0.095]}>
            {/* Semicircular 22k Gold Weighted Mass */}
            <mesh>
              <torusGeometry args={[0.66, 0.11, 16, 40, Math.PI]} />
              <meshPhysicalMaterial
                color="#DFB47C"
                metalness={0.98}
                roughness={0.14}
                clearcoat={0.85}
              />
            </mesh>
            {/* Skeleton Rotor Arms */}
            <mesh position={[-0.33, 0.16, 0]} rotation={[0, 0, -0.45]}>
              <boxGeometry args={[0.66, 0.075, 0.03]} />
              <meshStandardMaterial color="#DFB47C" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={[0.33, 0.16, 0]} rotation={[0, 0, 0.45]}>
              <boxGeometry args={[0.66, 0.075, 0.03]} />
              <meshStandardMaterial color="#DFB47C" metalness={0.95} roughness={0.18} />
            </mesh>
            {/* Central Ceramic Ball Bearing Hub */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.055, 24]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>

          {/* LAYER 5 (-Z): Sapphire Exhibition Caseback */}
          <group ref={casebackRef} position={[0, 0, -0.135]}>
            <mesh>
              <torusGeometry args={[0.92, 0.095, 20, 64]} />
              <meshPhysicalMaterial
                color={activeFinish.frameColor}
                metalness={0.95}
                roughness={0.2}
              />
            </mesh>
            <mesh rotation={[0, Math.PI, 0]}>
              <circleGeometry args={[0.84, 48]} />
              <meshPhysicalMaterial
                color="#E0F2FE"
                transparent
                opacity={0.16}
                roughness={0.04}
                clearcoat={1}
                iridescence={0.65}
              />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
}
