import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { DeviceFinishOption, Immersive3DConfig } from '@/types/siteConfig';

export type ViewOverrideMode = 'scroll' | 'exploded';

interface Smartphone3DProps {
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

function createOledScreenTexture(accentHex: string, glowHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1088;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 512, 1088);
    bgGrad.addColorStop(0, '#040507');
    bgGrad.addColorStop(0.5, '#090B11');
    bgGrad.addColorStop(1, '#030406');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 1088);

    // Sculptural titanium luminous light waves
    const orb = ctx.createRadialGradient(256, 560, 24, 256, 560, 340);
    orb.addColorStop(0, glowHex);
    orb.addColorStop(0.42, `${accentHex}55`);
    orb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb;
    ctx.fillRect(0, 140, 512, 860);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(256, 620 + i * 36, 220 - i * 36, 340 - i * 50, 0.32 - i * 0.18, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? `${accentHex}CC` : `${glowHex}55`;
      ctx.lineWidth = 30 - i * 8;
      ctx.filter = `blur(${18 + i * 6}px)`;
      ctx.stroke();
    }
    ctx.restore();

    // Dynamic Island
    ctx.fillStyle = '#020203';
    ctx.beginPath();
    ctx.roundRect(184, 34, 144, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#182848';
    ctx.beginPath();
    ctx.arc(298, 53, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#60A5FA';
    ctx.beginPath();
    ctx.arc(296, 51, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Minimal lockscreen clock
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('Sábado, 5 de Dezembro', 256, 152);

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 116px system-ui, -apple-system, sans-serif';
    ctx.fillText('10:09', 256, 266);

    // Home indicator bar
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.roundRect(172, 1044, 168, 8, 4);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createChipTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0C0D12';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(223, 196, 152, 0.42)';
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

    ctx.strokeStyle = '#DFC498';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, 168, 168);

    ctx.fillStyle = '#F5E4C3';
    ctx.textAlign = 'center';
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText('PRO', 128, 122);
    ctx.font = '600 18px monospace';
    ctx.fillStyle = '#DFC498';
    ctx.fillText('3NM · NEURAL', 128, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CAMERA_LENS_POSITIONS: [number, number][] = [
  [0.19, 0.2],
  [0.19, -0.2],
  [-0.18, 0.0],
];

export function Smartphone3D({
  config,
  activeFinish,
  progressRef,
  viewOverride,
  reducedMotion,
}: Smartphone3DProps) {
  const { viewport, size } = useThree();
  const stageGroupRef = useRef<THREE.Group>(null);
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
  const smoothedExplode = useRef(0);

  const targetFrameColor = useMemo(() => new THREE.Color(activeFinish.frameColor), [activeFinish.frameColor]);
  const targetBackColor = useMemo(() => new THREE.Color(activeFinish.backColor), [activeFinish.backColor]);
  const targetRingColor = useMemo(() => new THREE.Color(activeFinish.accentColor), [activeFinish.accentColor]);

  const screenTexture = useMemo(
    () => createOledScreenTexture(activeFinish.accentColor, activeFinish.screenGlow),
    [activeFinish.accentColor, activeFinish.screenGlow]
  );

  const chipTexture = useMemo(() => createChipTexture(), []);

  useEffect(() => () => screenTexture.dispose(), [screenTexture]);
  useEffect(() => () => chipTexture.dispose(), [chipTexture]);

  useFrame((state, delta) => {
    const colorSpeed = Math.min(1, delta * 6);
    frameMatRef.current?.color.lerp(targetFrameColor, colorSpeed);
    backMatRef.current?.color.lerp(targetBackColor, colorSpeed);
    ringMatRef.current?.color.lerp(targetRingColor, colorSpeed);

    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      progressRef.current,
      4.8,
      delta
    );
    const p = smoothedProgress.current;
    const isMobile = size.width < 1024;

    // Exact full-bleed viewport half-width so the phone ALWAYS sits cleanly in the opposite half from text
    const sideOffset = Math.min(1.85, viewport.width * 0.245);

    // 4-Act Spatial Zoning (Desktop alternates Right -> Left -> Right -> Left; Mobile sits cleanly Top)
    // Act 0 (0.00 - 0.25): Text LEFT  | Phone RIGHT (front OLED 3/4)
    // Act 1 (0.25 - 0.52): Text RIGHT | Phone LEFT  (rear Pro Triple-Camera 180° spin)
    // Act 2 (0.52 - 0.78): Text LEFT  | Phone RIGHT (5-layer Apple Exploded View!)
    // Act 3 (0.78 - 1.00): Text RIGHT | Phone LEFT  (reassembled hero titanium showcase)
    let targetX = isMobile ? 0 : sideOffset;
    let targetY = isMobile ? viewport.height * 0.19 : 0.04;
    let targetScale = isMobile ? 0.56 : 0.94;
    let targetRotY = -0.34;
    let targetRotX = 0.05;
    let targetRotZ = -0.04;

    if (p < 0.22) {
      targetX = isMobile ? 0 : sideOffset;
      targetRotY = -0.34;
      targetRotX = 0.05;
      targetRotZ = -0.04;
    } else if (p < 0.32) {
      const t = (p - 0.22) / 0.1;
      const s = t * t * (3 - 2 * t);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(sideOffset, -sideOffset, s);
      targetRotY = THREE.MathUtils.lerp(-0.34, Math.PI - 0.34, s);
      targetRotX = THREE.MathUtils.lerp(0.05, 0.07, s);
      targetRotZ = THREE.MathUtils.lerp(-0.04, 0.04, s);
    } else if (p < 0.48) {
      targetX = isMobile ? 0 : -sideOffset;
      targetRotY = Math.PI - 0.34;
      targetRotX = 0.07;
      targetRotZ = 0.04;
    } else if (p < 0.58) {
      const t = (p - 0.48) / 0.1;
      const s = t * t * (3 - 2 * t);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(-sideOffset, sideOffset * 0.92, s);
      targetRotY = THREE.MathUtils.lerp(Math.PI - 0.34, Math.PI * 0.64, s);
      targetRotX = THREE.MathUtils.lerp(0.07, 0.14, s);
      targetRotZ = THREE.MathUtils.lerp(0.04, -0.06, s);
      targetScale = isMobile ? 0.52 : 0.88;
    } else if (p < 0.74) {
      targetX = isMobile ? 0 : sideOffset * 0.92;
      targetRotY = Math.PI * 0.6;
      targetRotX = 0.12;
      targetRotZ = -0.05;
      targetScale = isMobile ? 0.52 : 0.88;
    } else if (p < 0.84) {
      const t = (p - 0.74) / 0.1;
      const s = t * t * (3 - 2 * t);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(sideOffset * 0.92, -sideOffset, s);
      targetRotY = THREE.MathUtils.lerp(Math.PI * 0.6, Math.PI + 0.38, s);
      targetRotX = THREE.MathUtils.lerp(0.12, 0.04, s);
      targetRotZ = THREE.MathUtils.lerp(-0.05, 0.03, s);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.52 : 0.88, isMobile ? 0.56 : 0.94, s);
    } else {
      targetX = isMobile ? 0 : -sideOffset;
      targetRotY = Math.PI + 0.38;
      targetRotX = 0.04;
      targetRotZ = 0.03;
    }

    const rawExplode = viewOverride === 'exploded' ? 1 : computeExplodeFactor(p);
    if (viewOverride === 'exploded') {
      targetRotY = targetX >= 0 ? Math.PI * 0.62 : Math.PI * 1.38;
      targetRotX = 0.13;
      targetScale = isMobile ? 0.5 : 0.86;
    }

    smoothedExplode.current = THREE.MathUtils.damp(
      smoothedExplode.current,
      rawExplode,
      5.5,
      delta
    );
    const explode = smoothedExplode.current;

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

    // 5-Layer Exploded View separation
    if (frontAssemblyRef.current) {
      frontAssemblyRef.current.position.z = 0.082 + explode * 0.82;
    }
    if (internalsRef.current) {
      internalsRef.current.visible = explode > 0.03;
    }
    if (chipRef.current) {
      chipRef.current.position.z = explode * 0.28;
      const t = reducedMotion ? 0 : state.clock.elapsedTime;
      chipRef.current.scale.setScalar(1 + explode * 0.1 + Math.sin(t * 2.5) * 0.02 * explode);
    }
    if (magsafeRef.current) {
      magsafeRef.current.position.z = -explode * 0.28;
    }
    if (backGlassRef.current) {
      backGlassRef.current.position.z = -0.082 - explode * 0.72;
    }
    if (cameraModuleRef.current) {
      cameraModuleRef.current.position.z = -0.1 - explode * 0.88;
    }
    if (lensGroupRef.current) {
      lensGroupRef.current.position.z = -0.045 - explode * 0.24;
    }
  });

  if (config.modelUrl) {
    return (
      <group ref={stageGroupRef}>
        <Float speed={reducedMotion ? 0 : 1.2} floatIntensity={reducedMotion ? 0 : 0.18}>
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
        speed={reducedMotion ? 0 : 1.25}
        rotationIntensity={reducedMotion ? 0 : 0.07}
        floatIntensity={reducedMotion ? 0 : 0.18}
      >
        <group ref={rootRef}>
          {/* Grade-5 Brushed Titanium Frame */}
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

            <RoundedBox args={[0.045, 0.18, 0.055]} radius={0.015} position={[-0.785, 0.88, 0]}>
              <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
            </RoundedBox>
            <RoundedBox args={[0.045, 0.34, 0.055]} radius={0.015} position={[-0.785, 0.48, 0]}>
              <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
            </RoundedBox>
            <RoundedBox args={[0.045, 0.34, 0.055]} radius={0.015} position={[-0.785, 0.05, 0]}>
              <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
            </RoundedBox>

            <RoundedBox args={[0.045, 0.46, 0.055]} radius={0.015} position={[0.785, 0.42, 0]}>
              <meshPhysicalMaterial color={activeFinish.frameColor} metalness={0.95} roughness={0.2} />
            </RoundedBox>
            <RoundedBox args={[0.03, 0.32, 0.05]} radius={0.012} position={[0.78, -0.58, 0]}>
              <meshStandardMaterial color="#18191D" metalness={0.6} roughness={0.3} />
            </RoundedBox>

            <mesh position={[0, -1.628, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.032, 0.14, 8, 16]} />
              <meshStandardMaterial color="#0A0A0C" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>

          {/* Front OLED + Ceramic Shield */}
          <group ref={frontAssemblyRef} position={[0, 0, 0.082]}>
            <RoundedBox args={[1.48, 3.18, 0.022]} radius={0.18} smoothness={6}>
              <meshPhysicalMaterial
                color="#050507"
                metalness={0.1}
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.04}
              />
            </RoundedBox>

            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[1.38, 3.04]} />
              <meshStandardMaterial
                map={screenTexture}
                emissiveMap={screenTexture}
                emissive="#FFFFFF"
                emissiveIntensity={0.85}
                roughness={0.12}
                metalness={0.05}
              />
            </mesh>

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

          {/* Internal Hardware (Exploded View) */}
          <group ref={internalsRef} visible={false}>
            <RoundedBox args={[0.92, 1.56, 0.05]} radius={0.04} position={[-0.16, -0.34, 0]}>
              <meshStandardMaterial color="#171920" metalness={0.45} roughness={0.35} />
            </RoundedBox>

            <mesh ref={chipRef} position={[0.24, 0.52, 0.05]}>
              <boxGeometry args={[0.56, 0.56, 0.045]} />
              <meshStandardMaterial
                map={chipTexture}
                emissive="#D8B57C"
                emissiveMap={chipTexture}
                emissiveIntensity={0.8}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>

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

          {/* Rear Frosted Glass Backplate */}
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

            <mesh position={[0, 0.05, -0.014]} rotation={[0, Math.PI, 0]}>
              <ringGeometry args={[0.13, 0.165, 32]} />
              <meshStandardMaterial
                color={activeFinish.accentColor}
                metalness={0.9}
                roughness={0.15}
              />
            </mesh>
          </group>

          {/* Rear Pro Triple-Camera Optical Plateau */}
          <group ref={cameraModuleRef} position={[0.32, 1.02, -0.1]}>
            <RoundedBox args={[0.76, 0.78, 0.048]} radius={0.15} smoothness={5}>
              <meshPhysicalMaterial
                color={activeFinish.backColor}
                metalness={0.28}
                roughness={0.2}
                clearcoat={0.9}
                clearcoatRoughness={0.08}
              />
            </RoundedBox>

            <mesh position={[-0.18, 0.24, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.062, 0.062, 0.014, 28]} />
              <meshStandardMaterial
                color="#FFF3D6"
                emissive="#FFE4AD"
                emissiveIntensity={0.65}
                roughness={0.2}
              />
            </mesh>

            <mesh position={[-0.18, -0.23, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.062, 0.062, 0.014, 28]} />
              <meshStandardMaterial color="#0A0B0F" metalness={0.6} roughness={0.12} />
            </mesh>

            <group ref={lensGroupRef} position={[0, 0, -0.045]}>
              {CAMERA_LENS_POSITIONS.map(([lx, ly], idx) => (
                <group key={idx} position={[lx, ly, 0]}>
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

                  <mesh position={[0, 0, -0.018]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.135, 0.135, 0.048, 32]} />
                    <meshStandardMaterial color="#06070A" metalness={0.7} roughness={0.2} />
                  </mesh>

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
    </group>
  );
}
