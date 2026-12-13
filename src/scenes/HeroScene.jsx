/**
 * HeroScene.jsx — R3F 3D hero scene
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  QUICK-TUNE REFERENCE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  MODEL_TARGET_SIZE   Desired longest-axis size in world units after scaling.
 *
 *  CAMERA_Z            Camera distance from origin along +Z.
 *
 *  CAMERA_FOV          Field of view in degrees.
 *
 *  AUTO_ROT_SPEED      Y-axis rotation rad/s.  Negative = clockwise.
 *
 *  INITIAL_ROT_Y       Starting Y rotation in degrees.
 *                      -90 = front face of the FBX facing the camera.
 *
 *  MAX_ROT_Y / _X      Mouse-hover tilt limits.
 *
 *  LERP_SPEED          Mouse tilt smoothing (lower = smoother).
 *
 *  ── LIGHTING ──
 *  ambientLight        Shadow floor — lower = more dramatic depth.
 *  keyLight            Main warm directional source (golden-hour from left).
 *  fillLight           Cool-blue fill on the shadow side — prevents pure black.
 *  rimLight            Warm backlight — separates model from background.
 *  toneMappingExposure Controls overall brightness after ACES tone map.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  MeshDistortMaterial,
  Float,
  Sparkles,
  useFBX,
} from "@react-three/drei";
import * as THREE from "three";

// ── Tune ──────────────────────────────────────────────────────────────────────
const MODEL_TARGET_SIZE = 4.5;    // ↑ from 4 — slightly larger, still fully visible
const CAMERA_Z          = 7;
const CAMERA_Y          = 0;
const CAMERA_FOV        = 42;

const AUTO_ROT_SPEED = -0.15;     // ↓ from -0.3 — slower, more cinematic
const INITIAL_ROT_Y  = THREE.MathUtils.degToRad(-90);
const MAX_ROT_Y      = THREE.MathUtils.degToRad(10);
const MAX_ROT_X      = THREE.MathUtils.degToRad(5);
const LERP_SPEED     = 0.04;

// ── Cinematic golden-hour lighting values ─────────────────────────────────────
// Change these without touching any component logic.
const AMBIENT_INTENSITY    = 0.25;

const KEY_POSITION         = [-5, 3, 4];   // warm golden side-light from left
const KEY_INTENSITY        = 2.8;
const KEY_COLOR            = "#FFD0A0";

const FILL_POSITION        = [4, 2, 3];    // cool blue-white fill on shadow side
const FILL_INTENSITY       = 0.45;
const FILL_COLOR           = "#C8D8FF";

const RIM_POSITION         = [2, 3, -5];   // warm back-light rim
const RIM_INTENSITY        = 1.8;
const RIM_COLOR            = "#FFBA70";

const TONE_MAPPING_EXPOSURE = 1.1;

const mouse    = { x: 0, y: 0 };
const FBX_PATH = "/assets/models/HeroModel/RocksName.fbx";

// ═══════════════════════════════════════════════════════════════════════════
//  HeroScene
// ═══════════════════════════════════════════════════════════════════════════

export default function HeroScene() {
  return (
    <Canvas
      camera={{ fov: CAMERA_FOV, near: 0.001, far: 100000, position: [0, CAMERA_Y, CAMERA_Z] }}
      gl={{
        antialias:          true,
        alpha:              true,          // transparent — blends into page bg
        powerPreference:    "high-performance",
        toneMapping:        THREE.ACESFilmicToneMapping,
        toneMappingExposure: TONE_MAPPING_EXPOSURE,
      }}
      shadows                              // enable shadow maps
      dpr={[1, 1.5]}
      frameloop="always"
      aria-hidden="true"
      className="w-full h-full"
    >
      {/* ── Cinematic golden-hour lighting ── */}

      {/* Ambient — sets the shadow floor; keep low for depth */}
      <ambientLight intensity={AMBIENT_INTENSITY} />

      {/* Key light — main warm directional from left, casts shadows */}
      <directionalLight
        position={KEY_POSITION}
        intensity={KEY_INTENSITY}
        color={KEY_COLOR}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.001}
      />

      {/* Fill light — cool blue-white, no shadows (performance) */}
      <directionalLight
        position={FILL_POSITION}
        intensity={FILL_INTENSITY}
        color={FILL_COLOR}
        castShadow={false}
      />

      {/* Rim light — warm back edge highlight */}
      <directionalLight
        position={RIM_POSITION}
        intensity={RIM_INTENSITY}
        color={RIM_COLOR}
        castShadow={false}
      />

      <Suspense fallback={<FallbackModelGroup />}>
        <FBXHero />
      </Suspense>

      {/* Subtle sparkles — warm amber tone matches the lighting */}
      <Sparkles count={25} scale={3.5} size={0.4} speed={0.15} opacity={0.18} color="#c8a96e" />
    </Canvas>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  FBXHero
// ═══════════════════════════════════════════════════════════════════════════

function FBXHero() {
  const fbx              = useFBX(FBX_PATH);
  const groupRef         = useRef();
  const smoothed         = useRef({ x: 0, y: 0 });
  const autoY            = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const group = groupRef.current;
    if (!group || ready) return;

    // Upgrade materials — preserve original FBX color/map, respond to lights.
    // Do NOT use metallic/emissive overrides — keep rock surface appearance.
    group.traverse((child) => {
      if (!child.isMesh) return;

      // Enable shadow casting/receiving on every mesh
      child.castShadow    = true;
      child.receiveShadow = true;

      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const replaced = mats.map((m) => {
        if (!m) return m;
        return new THREE.MeshStandardMaterial({
          color:           m.color     ? m.color.clone() : new THREE.Color(0xc8a060),
          map:             m.map       ?? null,
          normalMap:       m.normalMap ?? null,
          roughness:       m.roughness != null ? m.roughness : 0.65,
          metalness:       0.0,          // rock — no metalness
          side:            THREE.DoubleSide,
          envMapIntensity: 0.0,          // no HDRI env, lighting-only
        });
      });
      child.material = Array.isArray(child.material) ? replaced : replaced[0];
    });

    // Measure and centre
    group.scale.set(1, 1, 1);
    group.updateWorldMatrix(true, true);

    const box    = new THREE.Box3().setFromObject(group);
    const size   = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z);

    if (maxDim === 0) { group.scale.setScalar(1); setReady(true); return; }

    const s = MODEL_TARGET_SIZE / maxDim;
    group.scale.setScalar(s);
    group.updateWorldMatrix(true, true);

    const box2    = new THREE.Box3().setFromObject(group);
    const center2 = new THREE.Vector3();
    box2.getCenter(center2);
    group.position.sub(center2);

    setReady(true);
  }, [fbx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mouse tracking
  useEffect(() => {
    function onMove(e)    { mouse.x = (e.clientX/window.innerWidth-0.5)*2; mouse.y = -(e.clientY/window.innerHeight-0.5)*2; }
    function onLeave()    { mouse.x = 0; mouse.y = 0; }
    function onTouch(e)   { if(!e.touches[0]) return; mouse.x=(e.touches[0].clientX/window.innerWidth-0.5)*2; mouse.y=-(e.touches[0].clientY/window.innerHeight-0.5)*2; }
    function onTouchEnd() { mouse.x = 0; mouse.y = 0; }
    window.addEventListener("mousemove",  onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchmove",  onTouch,    { passive: true });
    window.addEventListener("touchend",   onTouchEnd);
    return () => {
      window.removeEventListener("mousemove",  onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchmove",  onTouch);
      window.removeEventListener("touchend",   onTouchEnd);
    };
  }, []);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || !ready) return;
    autoY.current += delta * AUTO_ROT_SPEED;
    const t    = 1 - Math.pow(LERP_SPEED, delta);
    const tgtY = THREE.MathUtils.clamp(mouse.x * MAX_ROT_Y, -MAX_ROT_Y, MAX_ROT_Y);
    const tgtX = THREE.MathUtils.clamp(mouse.y * MAX_ROT_X, -MAX_ROT_X, MAX_ROT_X);
    smoothed.current.y += (tgtY - smoothed.current.y) * t;
    smoothed.current.x += (tgtX - smoothed.current.x) * t;
    group.rotation.y = INITIAL_ROT_Y + autoY.current + smoothed.current.y;
    group.rotation.x = smoothed.current.x;
  });

  return (
    <Float speed={0.9} floatIntensity={0.4} floatingRange={[-0.08, 0.08]}>
      <group ref={groupRef} scale={[0, 0, 0]}>
        <primitive object={fbx} dispose={null} />
      </group>
    </Float>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  FallbackModelGroup — shown while FBX downloads
// ═══════════════════════════════════════════════════════════════════════════

function FallbackModelGroup() {
  const groupRef = useRef();
  const smoothed = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(e)    { mouse.x = (e.clientX/window.innerWidth-0.5)*2; mouse.y = -(e.clientY/window.innerHeight-0.5)*2; }
    function onLeave()    { mouse.x = 0; mouse.y = 0; }
    function onTouch(e)   { if(!e.touches[0]) return; mouse.x=(e.touches[0].clientX/window.innerWidth-0.5)*2; mouse.y=-(e.touches[0].clientY/window.innerHeight-0.5)*2; }
    function onTouchEnd() { mouse.x = 0; mouse.y = 0; }
    window.addEventListener("mousemove",  onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchmove",  onTouch,    { passive: true });
    window.addEventListener("touchend",   onTouchEnd);
    return () => {
      window.removeEventListener("mousemove",  onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchmove",  onTouch);
      window.removeEventListener("touchend",   onTouchEnd);
    };
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const t    = 1 - Math.pow(LERP_SPEED, delta);
    const tgtY = THREE.MathUtils.clamp(mouse.x * MAX_ROT_Y, -MAX_ROT_Y, MAX_ROT_Y);
    const tgtX = THREE.MathUtils.clamp(mouse.y * MAX_ROT_X, -MAX_ROT_X, MAX_ROT_X);
    smoothed.current.y += (tgtY - smoothed.current.y) * t;
    smoothed.current.x += (tgtX - smoothed.current.x) * t;
    groupRef.current.rotation.y = smoothed.current.y;
    groupRef.current.rotation.x = smoothed.current.x;
  });

  const wireGeo = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.45, 1);
    return new THREE.EdgesGeometry(base);
  }, []);
  const wireRef = useRef();
  useFrame((_, d) => {
    if (!wireRef.current) return;
    wireRef.current.rotation.y += d * 0.1;
    wireRef.current.rotation.z += d * 0.04;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.6} floatIntensity={0.8} floatingRange={[-0.12, 0.12]}>
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[1.1, 1]} />
          <MeshDistortMaterial color="#D6D4CD" emissive="#E8E7E1" emissiveIntensity={0.1}
            metalness={0.0} roughness={0.7} distort={0.25} speed={1.8} envMapIntensity={0} />
        </mesh>
      </Float>
      <lineSegments ref={wireRef} geometry={wireGeo}>
        <lineBasicMaterial color="#D6D4CD" transparent opacity={0.3} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
