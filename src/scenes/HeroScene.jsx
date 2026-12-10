/**
 * HeroScene.jsx — R3F 3D hero scene
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  QUICK-TUNE REFERENCE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  MODEL_TARGET_SIZE   Desired longest-axis size in world units after scaling.
 *                      Increase → bigger.  Decrease → smaller.  Default: 3
 *
 *  CAMERA_Z            Camera distance from origin along +Z.
 *                      Increase → farther back (more visible).  Default: 7
 *
 *  CAMERA_FOV          Field of view in degrees.  Default: 42
 *
 *  AUTO_ROT_SPEED      Y-axis rotation rad/s.  0 = stationary.  Default: 0
 *
 *  MAX_ROT_Y / _X      Mouse-hover tilt limits in degrees.
 *
 *  LERP_SPEED          Mouse tilt smoothing (lower = smoother).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  MeshDistortMaterial,
  Environment,
  Float,
  Sparkles,
  useFBX,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";

// ── Tune ──────────────────────────────────────────────────────────────────────
const MODEL_TARGET_SIZE = 4;      // world-unit longest axis
const CAMERA_Z          = 7;      // initial camera Z
const CAMERA_Y          = 0;      // camera height offset
const CAMERA_FOV        = 42;     // field of view

const AUTO_ROT_SPEED = -0.3;
/** Initial Y rotation of the model in degrees. 0 = front face. 180 = back face. */
const INITIAL_ROT_Y  = THREE.MathUtils.degToRad(-90);  // ← change this degree value
const MAX_ROT_Y      = THREE.MathUtils.degToRad(10);
const MAX_ROT_X      = THREE.MathUtils.degToRad(5);
const LERP_SPEED     = 0.04;

const mouse    = { x: 0, y: 0 };
const FBX_PATH = "/assets/images/models/HeroModel/RocksName.fbx";

// ═══════════════════════════════════════════════════════════════════════════
//  HeroScene
// ═══════════════════════════════════════════════════════════════════════════

export default function HeroScene() {
  return (
    <Canvas
      camera={{ fov: CAMERA_FOV, near: 0.001, far: 100000, position: [0, CAMERA_Y, CAMERA_Z] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance",
           toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      dpr={[1, 1.5]}
      frameloop="always"
      aria-hidden="true"
      className="w-full h-full"
    >
      {/* TEMP: scroll to zoom — remove OrbitControls when framing is set */}
      <OrbitControls enableRotate={false} enablePan={false} enableZoom={true}
        zoomSpeed={0.8} minDistance={0.1} maxDistance={99999} />

      {/*
       * ── THREE-POINT STUDIO LIGHTING ──────────────────────────────────
       *
       * To make the model BRIGHTER:  increase ambientLight intensity, or
       *                               increase keyLight intensity.
       * To make the model DARKER:    decrease ambientLight intensity first,
       *                               then reduce keyLight.
       * To add more depth/shadow:    lower ambientLight (0.2–0.3).
       * To warm up the tone:         change keyLight color toward "#ffe8c8".
       * To cool it down:             change keyLight color toward "#c8d8ff".
       *
       * Ambient  — base fill, controls how dark the shadows are.
       * Key      — main light source, defines shape and highlights.
       * Fill     — softens shadows on the unlit side.
       * Rim      — separates the model from the dark background.
       */}

      {/* Ambient — shadow floor. Lower = more dramatic shadows. */}
      <ambientLight intensity={0.4} />

      {/* Key light — main directional source, slightly warm */}
      <directionalLight
        position={[3, 5, 6]}
        intensity={1.0}
        color="#f5efe8"
      />

      {/* Fill light — softens the shadow side */}
      <directionalLight
        position={[-4, 2, 3]}
        intensity={0.3}
        color="#ffffff"
      />

      {/* Rim light — back edge highlight to lift model from background */}
      <directionalLight
        position={[0, 3, -5]}
        intensity={0.5}
        color="#ffffff"
      />

      {/* SweepLight disabled — re-enable by removing the comment below */}
      {/* <SweepLight /> */}

      {/* Environment disabled — re-enable by removing the comment below */}
      {/* <Environment preset="studio" /> */}

      <Suspense fallback={<FallbackModelGroup />}>
        <FBXHero />
      </Suspense>

      <Sparkles count={30} scale={3} size={0.5} speed={0.2} opacity={0.2} color="#c8a96e" />
    </Canvas>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  SweepLight
// ═══════════════════════════════════════════════════════════════════════════

function SweepLight() {
  const ref  = useRef();
  const tRef = useRef();
  const time = useRef(0);
  useEffect(() => {
    if (ref.current && tRef.current) {
      ref.current.target = tRef.current;
      ref.current.target.updateMatrixWorld();
    }
  }, []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    time.current += delta * 0.3;
    const a = Math.sin(time.current) * Math.PI * 0.85;
    ref.current.position.set(Math.sin(a) * 5, 3, Math.cos(a) * 2 + 5);
  });
  return (
    <>
      <directionalLight ref={ref} intensity={2.0} color="#ffd580" castShadow={false} />
      <mesh ref={tRef} position={[0, 0, 0]} visible={false}>
        <sphereGeometry args={[0.01]} /><meshBasicMaterial />
      </mesh>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  FBXHero — two-pass: render at scale 0 → measure → apply correct scale
// ═══════════════════════════════════════════════════════════════════════════

function FBXHero() {
  const fbx              = useFBX(FBX_PATH);
  const groupRef         = useRef();
  const smoothed         = useRef({ x: 0, y: 0 });
  const autoY            = useRef(0);
  const [ready, setReady] = useState(false);

  // Pass 1 — render the fbx at scale 0 (invisible) so Three.js builds the
  // scene graph. Then useEffect fires with valid world matrices.
  useEffect(() => {
    const group = groupRef.current;
    if (!group || ready) return;

    // Upgrade materials to MeshStandardMaterial so they respond to all lights
    group.traverse((child) => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const replaced = mats.map((m) => {
        if (!m) return m;
        return new THREE.MeshStandardMaterial({
          color:           m.color     ? m.color.clone() : new THREE.Color(0xc8a060),
          map:             m.map       ?? null,
          normalMap:       m.normalMap ?? null,
          roughness:       m.roughness ?? 0.6,
          metalness:       m.metalness ?? 0.1,
          side:            THREE.DoubleSide,
          envMapIntensity: 0.4,
        });
      });
      child.material = Array.isArray(child.material) ? replaced : replaced[0];
    });

    // Measure world bounding box now that the object is in the scene
    group.scale.set(1, 1, 1);
    group.updateWorldMatrix(true, true);

    const box    = new THREE.Box3().setFromObject(group);
    const size   = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z);

    console.log("[FBXHero] rawSize:", size.toArray().map(v => v.toFixed(1)).join(", "),
                "| maxDim:", maxDim.toFixed(1));

    if (maxDim === 0) {
      console.warn("[FBXHero] bounding box is zero — check FBX export");
      group.scale.setScalar(1);
      setReady(true);
      return;
    }

    // Pass 2 — apply correct scale and centre
    const s = MODEL_TARGET_SIZE / maxDim;
    group.scale.setScalar(s);
    group.updateWorldMatrix(true, true);

    // Re-measure to find scaled centre
    const box2    = new THREE.Box3().setFromObject(group);
    const center2 = new THREE.Vector3();
    box2.getCenter(center2);
    group.position.sub(center2);   // shift so centre is at world origin

    console.log("[FBXHero] scale:", s.toFixed(5), "| centre offset:", center2.toArray().map(v => v.toFixed(3)).join(", "));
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
    // Start invisible (scale 0) until useEffect measures and corrects the scale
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
        <mesh>
          <icosahedronGeometry args={[1.1, 1]} />
          <MeshDistortMaterial color="#412D15" emissive="#1F150C" emissiveIntensity={0.4}
            metalness={0.9} roughness={0.2} distort={0.25} speed={1.8} envMapIntensity={1.2} />
        </mesh>
      </Float>
      <lineSegments ref={wireRef} geometry={wireGeo}>
        <lineBasicMaterial color="#E1DCC9" transparent opacity={0.06} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
