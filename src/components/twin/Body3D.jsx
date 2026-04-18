import { useRef, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls, Html, Sphere, Cylinder,
  Torus, RoundedBox
} from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import usePatientStore from '../../store/patientStore';
import { ORGAN_LABELS } from '../../data/mockData';

const ORGAN_SEVERITY_COLORS = {
  critical:     '#ff4757',
  moderate:     '#ffb347',
  normal:       '#00ff88',
  ai_generated: '#00d4ff',
};

// ─────────────────────────────────────────────────────────────
// ORGAN MESH
// ─────────────────────────────────────────────────────────────
function OrganMesh({ organKey, position, scale = [1, 1, 1], severity, shape = 'sphere', condition, onSelect, isSelected, aiUpdated, aiNote }) {
  const meshRef = useRef();
  const glowRef = useRef();
  const [hovered, setHovered] = useState(false);
  const displaySeverity = aiUpdated ? 'ai_generated' : severity;
  const color = ORGAN_SEVERITY_COLORS[displaySeverity] || '#00ff88';
  const isCritical = severity === 'critical' && !aiUpdated;
  const isModerate = severity === 'moderate' && !aiUpdated;
  const isAI = !!aiUpdated;

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();

    if (isCritical) {
      const pulse = 1 + Math.sin(t * 3.5) * 0.1;
      meshRef.current.scale.set(scale[0] * pulse, scale[1] * pulse, scale[2] * pulse);
    } else if (isModerate) {
      const pulse = 1 + Math.sin(t * 1.8) * 0.05;
      meshRef.current.scale.set(scale[0] * pulse, scale[1] * pulse, scale[2] * pulse);
    } else if (isAI) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.06;
      meshRef.current.scale.set(scale[0] * pulse, scale[1] * pulse, scale[2] * pulse);
    }

    if (meshRef.current.material) {
      const target = hovered || isSelected ? 1.8 : isCritical ? 1.2 : isModerate ? 0.7 : isAI ? 1.1 : 0.4;
      meshRef.current.material.emissiveIntensity = THREE.MathUtils.lerp(
        meshRef.current.material.emissiveIntensity, target, 0.12
      );
    }
  });

  const commonProps = {
    ref: meshRef,
    position,
    onPointerOver: (e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; },
    onPointerOut:  (e) => { e.stopPropagation(); setHovered(false); document.body.style.cursor = 'default'; },
    onClick:       (e) => { e.stopPropagation(); onSelect(organKey); },
  };

  const mat = (
    <meshPhysicalMaterial
      color={color}
      emissive={color}
      emissiveIntensity={isCritical ? 1.2 : isModerate ? 0.7 : 0.4}
      roughness={0.15}
      metalness={0.0}
      transparent
      opacity={hovered || isSelected ? 0.95 : 0.85}
      transmission={0.1}
      thickness={0.5}
    />
  );

  return (
    <group>
      {/* Core organ mesh */}
      {shape === 'sphere'   && <Sphere   {...commonProps} args={[1, 20, 20]} scale={scale}>{mat}</Sphere>}
      {shape === 'box'      && <RoundedBox {...commonProps} args={[1, 1, 1]} radius={0.15} scale={scale}>{mat}</RoundedBox>}
      {shape === 'cylinder' && <Cylinder  {...commonProps} args={[0.3, 0.4, 1, 14]} scale={scale}>{mat}</Cylinder>}
      {shape === 'torus'    && <Torus     {...commonProps} args={[0.55, 0.18, 12, 26]} scale={scale}>{mat}</Torus>}

      {/* Point light for glow */}
      {(isCritical || isModerate || isAI || isSelected) && (
        <pointLight
          position={position}
          color={color}
          intensity={isCritical ? 1.8 : isAI ? 1.4 : 0.9}
          distance={0.7}
        />
      )}

      {/* Tooltip */}
      {hovered && (
        <Html position={[position[0] + 0.25, position[1] + 0.1, position[2] + 0.25]} style={{ pointerEvents: 'none' }}>
          <div className="organ-tooltip" style={{ color, borderColor: `${color}60` }}>
            <div style={{ fontWeight: 700, fontSize: 12 }}>{ORGAN_LABELS[organKey] || organKey}</div>
            <div style={{ fontSize: 11, color: '#8892a4', marginTop: 2 }}>
              {condition?.slice(0, 42)}{condition?.length > 42 ? '…' : ''}
            </div>
            {isAI && <div style={{ fontSize: 10, color: '#00d4ff', marginTop: 3 }}>⚡ AI-updated</div>}
          </div>
        </Html>
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// REALISTIC HUMAN BODY — anatomically proportioned
// ─────────────────────────────────────────────────────────────

/* Skin material — slightly translucent with holographic tint */
function SkinMat({ opacity = 0.42, tint = '#0a2a4a' }) {
  return (
    <meshPhysicalMaterial
      color={tint}
      emissive="#001a3a"
      emissiveIntensity={0.15}
      roughness={0.55}
      metalness={0.05}
      transparent
      opacity={opacity}
      side={THREE.DoubleSide}
    />
  );
}

/* Wireframe overlay for the sci-fi effect */
function WireframeMat({ color = '#00d4ff', opacity = 0.07 }) {
  return (
    <meshBasicMaterial
      color={color}
      wireframe
      transparent
      opacity={opacity}
    />
  );
}

function BodyOutline({ gender }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    // Very subtle breathing motion
    const t = clock.getElapsedTime();
    const breathe = 1 + Math.sin(t * 0.9) * 0.008;
    groupRef.current.scale.set(breathe, breathe, breathe);
  });

  return (
    <group ref={groupRef}>

      {/* ── HEAD ── */}
      {/* Cranium */}
      <Sphere args={[0.255, 32, 32]} position={[0, 1.72, 0]}>
        <SkinMat opacity={0.38} />
      </Sphere>
      <Sphere args={[0.255, 32, 32]} position={[0, 1.72, 0]}>
        <WireframeMat opacity={0.06} />
      </Sphere>
      {/* Face — slightly flatter front */}
      <Sphere args={[0.23, 20, 20]} position={[0, 1.70, 0.055]} scale={[1, 0.92, 0.82]}>
        <SkinMat opacity={0.28} tint="#0d2d50" />
      </Sphere>
      {/* Jaw */}
      <Sphere args={[0.18, 16, 16]} position={[0, 1.57, 0.02]} scale={[1, 0.6, 0.9]}>
        <SkinMat opacity={0.3} />
      </Sphere>

      {/* ── NECK ── */}
      <Cylinder args={[0.095, 0.115, 0.24, 16]} position={[0, 1.44, 0]}>
        <SkinMat opacity={0.45} />
      </Cylinder>

      {/* ── TORSO ── */}
      {/* Upper chest — wider shoulders */}
      <RoundedBox args={[0.76, 0.52, 0.38]} radius={0.1} position={[0, 0.98, 0]}>
        <SkinMat opacity={0.42} />
      </RoundedBox>
      <RoundedBox args={[0.76, 0.52, 0.38]} radius={0.1} position={[0, 0.98, 0]}>
        <WireframeMat opacity={0.055} />
      </RoundedBox>
      {/* Mid torso */}
      <RoundedBox args={[0.66, 0.46, 0.36]} radius={0.09} position={[0, 0.55, 0]}>
        <SkinMat opacity={0.43} />
      </RoundedBox>
      {/* Abs / lower torso — slight taper */}
      <RoundedBox args={[0.60, 0.34, 0.33]} radius={0.08} position={[0, 0.18, 0]}>
        <SkinMat opacity={0.40} />
      </RoundedBox>
      {/* Pelvis */}
      <RoundedBox args={[0.68, 0.30, 0.35]} radius={0.09} position={[0, -0.07, 0]}>
        <SkinMat opacity={0.40} />
      </RoundedBox>

      {/* ── CLAVICLES ── */}
      <Cylinder args={[0.026, 0.026, 0.28, 8]} position={[-0.22, 1.23, 0.1]} rotation={[0, 0, 0.55]}>
        <SkinMat opacity={0.45} tint="#0c2640" />
      </Cylinder>
      <Cylinder args={[0.026, 0.026, 0.28, 8]} position={[0.22, 1.23, 0.1]} rotation={[0, 0, -0.55]}>
        <SkinMat opacity={0.45} tint="#0c2640" />
      </Cylinder>

      {/* ── SHOULDERS ── */}
      <Sphere args={[0.115, 16, 16]} position={[-0.44, 1.05, 0]}>
        <SkinMat opacity={0.42} />
      </Sphere>
      <Sphere args={[0.115, 16, 16]} position={[0.44, 1.05, 0]}>
        <SkinMat opacity={0.42} />
      </Sphere>

      {/* ── UPPER ARMS ── */}
      <Cylinder args={[0.092, 0.078, 0.56, 14]} position={[-0.52, 0.75, 0]} rotation={[0, 0, 0.22]}>
        <SkinMat opacity={0.42} />
      </Cylinder>
      <Cylinder args={[0.092, 0.078, 0.56, 14]} position={[0.52, 0.75, 0]} rotation={[0, 0, -0.22]}>
        <SkinMat opacity={0.42} />
      </Cylinder>

      {/* ── ELBOWS ── */}
      <Sphere args={[0.073, 12, 12]} position={[-0.60, 0.45, 0]}>
        <SkinMat opacity={0.42} />
      </Sphere>
      <Sphere args={[0.073, 12, 12]} position={[0.60, 0.45, 0]}>
        <SkinMat opacity={0.42} />
      </Sphere>

      {/* ── FOREARMS ── */}
      <Cylinder args={[0.068, 0.055, 0.52, 12]} position={[-0.64, 0.16, 0]} rotation={[0, 0, 0.35]}>
        <SkinMat opacity={0.40} />
      </Cylinder>
      <Cylinder args={[0.068, 0.055, 0.52, 12]} position={[0.64, 0.16, 0]} rotation={[0, 0, -0.35]}>
        <SkinMat opacity={0.40} />
      </Cylinder>

      {/* ── WRISTS + HANDS ── */}
      <Sphere args={[0.052, 10, 10]} position={[-0.70, -0.10, 0]}>
        <SkinMat opacity={0.37} />
      </Sphere>
      <Sphere args={[0.052, 10, 10]} position={[0.70, -0.10, 0]}>
        <SkinMat opacity={0.37} />
      </Sphere>
      <RoundedBox args={[0.09, 0.13, 0.04]} radius={0.02} position={[-0.70, -0.22, 0]}>
        <SkinMat opacity={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.09, 0.13, 0.04]} radius={0.02} position={[0.70, -0.22, 0]}>
        <SkinMat opacity={0.35} />
      </RoundedBox>

      {/* ── HIPS ── */}
      <Sphere args={[0.13, 14, 14]} position={[-0.22, -0.2, 0]}>
        <SkinMat opacity={0.40} />
      </Sphere>
      <Sphere args={[0.13, 14, 14]} position={[0.22, -0.2, 0]}>
        <SkinMat opacity={0.40} />
      </Sphere>

      {/* ── THIGHS ── */}
      <Cylinder args={[0.125, 0.105, 0.74, 14]} position={[-0.215, -0.60, 0]}>
        <SkinMat opacity={0.41} />
      </Cylinder>
      <Cylinder args={[0.125, 0.105, 0.74, 14]} position={[0.215, -0.60, 0]}>
        <SkinMat opacity={0.41} />
      </Cylinder>

      {/* ── KNEES ── */}
      <Sphere args={[0.098, 12, 12]} position={[-0.215, -1.01, 0]}>
        <SkinMat opacity={0.40} />
      </Sphere>
      <Sphere args={[0.098, 12, 12]} position={[0.215, -1.01, 0]}>
        <SkinMat opacity={0.40} />
      </Sphere>

      {/* ── CALVES ── */}
      <Cylinder args={[0.090, 0.072, 0.68, 14]} position={[-0.215, -1.40, 0]}>
        <SkinMat opacity={0.40} />
      </Cylinder>
      <Cylinder args={[0.090, 0.072, 0.68, 14]} position={[0.215, -1.40, 0]}>
        <SkinMat opacity={0.40} />
      </Cylinder>

      {/* ── ANKLES + FEET ── */}
      <Sphere args={[0.062, 10, 10]} position={[-0.215, -1.78, 0]}>
        <SkinMat opacity={0.38} />
      </Sphere>
      <Sphere args={[0.062, 10, 10]} position={[0.215, -1.78, 0]}>
        <SkinMat opacity={0.38} />
      </Sphere>
      <RoundedBox args={[0.13, 0.09, 0.23]} radius={0.03} position={[-0.215, -1.83, 0.06]}>
        <SkinMat opacity={0.36} />
      </RoundedBox>
      <RoundedBox args={[0.13, 0.09, 0.23]} radius={0.03} position={[0.215, -1.83, 0.06]}>
        <SkinMat opacity={0.36} />
      </RoundedBox>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// SKELETON BONES — subtle inner structure
// ─────────────────────────────────────────────────────────────
function SkeletonHints() {
  const boneMat = (
    <meshBasicMaterial color="#1a4a7a" transparent opacity={0.18} />
  );
  return (
    <group>
      {/* Spine */}
      <Cylinder args={[0.022, 0.026, 1.80, 8]} position={[0, 0.52, -0.10]}>
        {boneMat}
      </Cylinder>
      {/* Ribcage suggestion — left */}
      {[-0.12, -0.06, 0.0, 0.06, 0.12].map((dy, i) => (
        <group key={i}>
          <Cylinder args={[0.012, 0.012, 0.32, 6]} position={[-0.22, 0.90 + dy, 0.04]} rotation={[0.3, 0, 0.7]}>
            {boneMat}
          </Cylinder>
          <Cylinder args={[0.012, 0.012, 0.32, 6]} position={[0.22, 0.90 + dy, 0.04]} rotation={[0.3, 0, -0.7]}>
            {boneMat}
          </Cylinder>
        </group>
      ))}
      {/* Sternum */}
      <Cylinder args={[0.018, 0.018, 0.50, 6]} position={[0, 0.87, 0.14]}>
        {boneMat}
      </Cylinder>
      {/* Femurs */}
      <Cylinder args={[0.030, 0.028, 0.74, 8]} position={[-0.215, -0.60, 0]}>
        {boneMat}
      </Cylinder>
      <Cylinder args={[0.030, 0.028, 0.74, 8]} position={[0.215, -0.60, 0]}>
        {boneMat}
      </Cylinder>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// ENERGY / CIRCULATION LINES — animated bioelectric flow
// ─────────────────────────────────────────────────────────────
function EnergyParticle({ path, speed = 1, color = '#00d4ff' }) {
  const meshRef = useRef();
  const progressRef = useRef(Math.random());

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    progressRef.current = (progressRef.current + delta * speed * 0.25) % 1;
    const t = progressRef.current;

    // Lerp along the path
    const idx = t * (path.length - 1);
    const i = Math.floor(idx);
    const f = idx - i;
    const p1 = path[Math.min(i, path.length - 1)];
    const p2 = path[Math.min(i + 1, path.length - 1)];

    meshRef.current.position.set(
      p1[0] + (p2[0] - p1[0]) * f,
      p1[1] + (p2[1] - p1[1]) * f,
      p1[2] + (p2[2] - p1[2]) * f
    );

    const opacity = Math.sin(t * Math.PI) * 0.9;
    if (meshRef.current.material) {
      meshRef.current.material.opacity = opacity;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.012, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} />
    </mesh>
  );
}

const CIRCULATION_PATHS = [
  // Heart → brain artery
  { path: [[-0.06, 0.95, 0.1], [-0.03, 1.20, 0.08], [0, 1.44, 0.05], [0, 1.68, 0]], color: '#ff6b6b', speed: 1.1 },
  // Heart → left arm
  { path: [[-0.1, 0.92, 0.1], [-0.3, 1.0, 0.05], [-0.52, 0.75, 0], [-0.64, 0.16, 0], [-0.70, -0.22, 0]], color: '#ff8c8c', speed: 0.9 },
  // Heart → right arm
  { path: [[-0.1, 0.92, 0.1], [0.3, 1.0, 0.05], [0.52, 0.75, 0], [0.64, 0.16, 0], [0.70, -0.22, 0]], color: '#ff8c8c', speed: 0.85 },
  // Heart → left leg
  { path: [[-0.06, 0.55, 0.05], [-0.14, 0.10, 0.0], [-0.215, -0.60, 0], [-0.215, -1.40, 0], [-0.215, -1.83, 0]], color: '#4fc3ff', speed: 0.75 },
  // Heart → right leg
  { path: [[-0.04, 0.55, 0.05], [0.14, 0.10, 0.0], [0.215, -0.60, 0], [0.215, -1.40, 0], [0.215, -1.83, 0]], color: '#4fc3ff', speed: 0.80 },
  // Spine neural
  { path: [[0, 1.40, -0.1], [0, 0.90, -0.15], [0, 0.40, -0.15], [0, -0.10, -0.12]], color: '#00d4ff', speed: 1.4 },
];

function CirculationSystem() {
  return (
    <group>
      {CIRCULATION_PATHS.map((p, i) =>
        [0, 0.33, 0.66].map((offset, j) => (
          <EnergyParticle
            key={`${i}-${j}`}
            path={p.path}
            color={p.color}
            speed={p.speed + offset * 0.2}
          />
        ))
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// ORGAN CONFIGS — mapped to new body proportions
// ─────────────────────────────────────────────────────────────
const ORGAN_CONFIGS = {
  brain:        { position: [0,     1.70,  0.02], scale: [0.200, 0.175, 0.185], shape: 'sphere'   },
  thyroid:      { position: [0,     1.38,  0.09], scale: [0.110, 0.065, 0.060], shape: 'sphere'   },
  heart:        { position: [-0.09, 0.92,  0.10], scale: [0.130, 0.145, 0.120], shape: 'sphere'   },
  left_lung:    { position: [-0.21, 0.80,  0.04], scale: [0.135, 0.260, 0.115], shape: 'sphere'   },
  right_lung:   { position: [ 0.21, 0.80,  0.04], scale: [0.135, 0.260, 0.115], shape: 'sphere'   },
  liver:        { position: [ 0.16, 0.52,  0.09], scale: [0.190, 0.145, 0.115], shape: 'sphere'   },
  stomach:      { position: [-0.12, 0.48,  0.09], scale: [0.125, 0.120, 0.100], shape: 'sphere'   },
  pancreas:     { position: [ 0,    0.40,  0.04], scale: [0.145, 0.055, 0.055], shape: 'box'      },
  left_kidney:  { position: [-0.20, 0.28, -0.06], scale: [0.095, 0.125, 0.080], shape: 'sphere'   },
  right_kidney: { position: [ 0.20, 0.28, -0.06], scale: [0.095, 0.125, 0.080], shape: 'sphere'   },
  intestines:   { position: [ 0,    0.06,  0.04], scale: [0.70,  0.70,  0.70],  shape: 'torus'    },
  spine:        { position: [ 0,    0.52, -0.14], scale: [0.038, 0.92,  0.038], shape: 'cylinder' },
  bladder:      { position: [ 0,   -0.20,  0.06], scale: [0.095, 0.095, 0.085], shape: 'sphere'   },
};

// ─────────────────────────────────────────────────────────────
// PARTICLE FIELD
// ─────────────────────────────────────────────────────────────
function ParticleField() {
  const ref = useRef();
  const count = 200;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 7;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.035;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.02) * 0.05;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#00d4ff" size={0.022} transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────
// HOLOGRAPHIC RINGS
// ─────────────────────────────────────────────────────────────
function HoloRings() {
  const ref1 = useRef();
  const ref2 = useRef();
  const ref3 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref1.current) { ref1.current.rotation.z = t * 0.3;  ref1.current.rotation.x = t * 0.1; }
    if (ref2.current) { ref2.current.rotation.z = -t * 0.2; ref2.current.rotation.y = t * 0.15; }
    if (ref3.current) { ref3.current.rotation.x = t * 0.18; ref3.current.rotation.y = -t * 0.22; }
  });

  const ringMat = (color, opacity) => (
    <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} />
  );

  return (
    <group position={[0, 0.1, 0]}>
      <Torus ref={ref1} args={[1.45, 0.008, 6, 80]} position={[0, 0, 0]}>
        {ringMat('#00d4ff', 0.20)}
      </Torus>
      <Torus ref={ref2} args={[1.75, 0.005, 6, 80]} position={[0, 0, 0]}>
        {ringMat('#00ff88', 0.12)}
      </Torus>
      <Torus ref={ref3} args={[1.15, 0.006, 6, 80]} position={[0, 0, 0]}>
        {ringMat('#00d4ff', 0.14)}
      </Torus>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// GRID FLOOR
// ─────────────────────────────────────────────────────────────
function GridFloor() {
  return (
    <group position={[0, -2.1, 0]}>
      <gridHelper args={[8, 24, '#00d4ff', '#00d4ff']} />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// FLOOR REFLECTION GLOW DISC
// ─────────────────────────────────────────────────────────────
function FloorGlow() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.material.opacity = 0.08 + Math.sin(t * 0.8) * 0.03;
    }
  });
  return (
    <mesh ref={ref} position={[0, -2.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.1, 40]} />
      <meshBasicMaterial color="#00d4ff" transparent opacity={0.1} />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// SMOOTH CAMERA CONTROLLER
// ─────────────────────────────────────────────────────────────
function CameraController({ targetOrgan }) {
  const { camera } = useThree();
  const targetPos = targetOrgan ? ORGAN_CONFIGS[targetOrgan]?.position : null;

  useFrame(() => {
    if (targetPos) {
      const desired = new THREE.Vector3(
        targetPos[0] * 2.2,
        targetPos[1] - 0.2 + 0.5,
        2.0
      );
      camera.position.lerp(desired, 0.04);
    }
  });
  return null;
}

// ─────────────────────────────────────────────────────────────
// SCENE
// ─────────────────────────────────────────────────────────────
function Scene({ patient, selectedOrgan, onOrganSelect }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.25} color="#0a2040" />
      <directionalLight position={[3, 5, 3]}   intensity={1.0} color="#ffffff" castShadow />
      <directionalLight position={[-3, 3, -2]}  intensity={0.4} color="#00d4ff" />
      <directionalLight position={[0, -2, 3]}   intensity={0.25} color="#004466" />
      <pointLight       position={[0, 4, 2]}    intensity={0.8} color="#00d4ff" distance={7} />
      <pointLight       position={[0, -1, 2]}   intensity={0.4} color="#001840" distance={4} />
      <spotLight        position={[0, 6, 0]}     angle={0.5} penumbra={0.8} intensity={0.7} color="#ffffff" />

      {/* Scene elements */}
      <ParticleField />
      <HoloRings />
      <GridFloor />
      <FloorGlow />
      <CameraController targetOrgan={selectedOrgan} />

      {/* Main body group */}
      <group position={[0, -0.1, 0]}>
        <SkeletonHints />
        <BodyOutline />
        <CirculationSystem />

        {/* Organs */}
        {patient && Object.entries(ORGAN_CONFIGS).map(([key, cfg]) => {
          const oc = patient.organ_conditions?.[key];
          if (!oc) return null;
          return (
            <OrganMesh
              key={key}
              organKey={key}
              position={cfg.position}
              scale={cfg.scale}
              shape={cfg.shape}
              severity={oc.severity}
              condition={oc.condition}
              onSelect={onOrganSelect}
              isSelected={selectedOrgan === key}
              aiUpdated={oc.ai_updated}
              aiNote={oc.ai_note}
            />
          );
        })}
      </group>

      {/* Post-processing */}
      <EffectComposer>
        <Bloom
          intensity={1.0}
          luminanceThreshold={0.22}
          luminanceSmoothing={0.82}
          mipmapBlur
        />
        <ChromaticAberration
          offset={[0.0006, 0.0006]}
        />
      </EffectComposer>

      <OrbitControls
        enablePan={false}
        enableZoom
        zoomSpeed={0.5}
        minDistance={1.8}
        maxDistance={6}
        minPolarAngle={Math.PI * 0.08}
        maxPolarAngle={Math.PI * 0.92}
        autoRotate={!selectedOrgan}
        autoRotateSpeed={0.7}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// EXPORTED COMPONENT
// ─────────────────────────────────────────────────────────────
export default function Body3D({ patient }) {
  const { selectedOrgan, selectOrgan } = usePatientStore();

  const handleOrganSelect = (key) => {
    selectOrgan(key === selectedOrgan ? null : key);
  };

  return (
    <div className="canvas-wrapper flex flex-col">
      <div className="flex-1" style={{ minHeight: 0 }}>
        <Canvas
          camera={{ position: [0, 0.2, 3.8], fov: 42 }}
          style={{ width: '100%', height: '100%' }}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
          dpr={[1, 2]}
          shadows
        >
          <Suspense fallback={null}>
            <Scene
              patient={patient}
              selectedOrgan={selectedOrgan}
              onOrganSelect={handleOrganSelect}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Bottom label */}
      <div className="px-3 py-2 border-t border-cyan/10 flex items-center justify-between">
        <div className="text-xs text-cyan/60 font-mono tracking-widest uppercase">
          DIGITAL TWIN — {patient?.name?.toUpperCase()}
        </div>
        <div className="text-xs text-muted/50 font-mono">Drag · Scroll to zoom</div>
      </div>

      {/* Legend */}
      <div className="px-3 py-2 flex items-center gap-3 flex-wrap">
        {[
          ['critical', '#ff4757', 'Critical'],
          ['moderate', '#ffb347', 'Moderate'],
          ['normal',   '#00ff88', 'Normal'],
          ['ai',       '#00d4ff', 'AI Updated'],
        ].map(([k, c, l]) => (
          <div key={k} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{
              backgroundColor: c,
              boxShadow: `0 0 6px ${c}`,
              ...(k === 'ai' ? { animation: 'pulseCyan 2s ease-in-out infinite' } : {})
            }} />
            <span className={`text-[10px] ${k === 'ai' ? 'text-cyan' : 'text-muted'}`}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
