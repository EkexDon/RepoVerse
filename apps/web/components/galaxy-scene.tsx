"use client";

import { Billboard, Float, Line, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Suspense, useMemo, useRef } from "react";
import { AdditiveBlending, Color, Group, MathUtils, Mesh, Vector3 } from "three";
import type { Repository } from "../lib/mock-data";

type GalaxySceneProps = {
  repositories: Repository[];
  selectedId: string;
  entered: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
};

const orbitalData = [
  { radius: 4.6, speed: 0.11, tilt: 0.18, phase: 0.4, scale: 1.05 },
  { radius: 6.8, speed: -0.075, tilt: -0.3, phase: 2.2, scale: 0.76 },
  { radius: 8.8, speed: 0.055, tilt: 0.36, phase: 4.1, scale: 0.82 },
  { radius: 10.7, speed: -0.042, tilt: -0.16, phase: 5.3, scale: 0.57 },
  { radius: 12.6, speed: 0.03, tilt: 0.22, phase: 3.3, scale: 0.5 }
];

function CameraRig({ entered, selectedId, reducedMotion, repositories }: Pick<GalaxySceneProps, "entered" | "selectedId" | "reducedMotion" | "repositories">) {
  const { camera, pointer } = useThree();
  const target = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    if (entered) return;
    const selectedIndex = repositories.findIndex((repository) => repository.id === selectedId);
    const distance = 24;
    target.set(pointer.x * 0.7, pointer.y * 0.35, distance - selectedIndex * 0.08);
    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * 2.4);
    camera.position.lerp(target, damping);
    camera.lookAt(pointer.x * 0.28, pointer.y * 0.16, 0);
    camera.rotation.z = MathUtils.lerp(camera.rotation.z, pointer.x * -0.025, damping);
  });

  return null;
}

function OrbitPath({ radius, tilt }: { radius: number; tilt: number }) {
  const points = useMemo(() => Array.from({ length: 97 }, (_, index) => {
    const angle = index / 96 * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * tilt, Math.sin(angle) * radius] as [number, number, number];
  }), [radius, tilt]);

  return <Line points={points} color="#6472a8" transparent opacity={0.12} lineWidth={0.45} />;
}

function CommitField({ color, count, active }: { color: string; count: number; active: boolean }) {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const angle = index * 2.399963;
      const radius = 1.1 + ((index * 37) % 100) / 56;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = Math.sin(index * 1.71) * 0.9;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    return positions;
  }, [count]);

  const pointsRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (pointsRef.current && active) pointsRef.current.rotation.y += delta * 0.22;
  });

  return (
    <group ref={pointsRef} visible={active}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial color={color} size={0.045} transparent opacity={0.75} sizeAttenuation depthWrite={false} blending={AdditiveBlending} />
      </points>
    </group>
  );
}

function Satellite({ color, index }: { color: string; index: number }) {
  const pivot = useRef<Group>(null);
  useFrame((state) => {
    if (pivot.current) pivot.current.rotation.y = state.clock.elapsedTime * (0.45 + index * 0.12) + index;
  });

  return (
    <group ref={pivot} rotation={[0.4 + index * 0.2, 0, 0]}>
      <mesh position={[1.35 + index * 0.25, 0, 0]} scale={0.08 + index * 0.018}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} roughness={0.4} />
      </mesh>
    </group>
  );
}

function RepositoryPlanet({ repository, index, selected, paused, reducedMotion, onSelect }: {
  repository: Repository;
  index: number;
  selected: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}) {
  const group = useRef<Group>(null);
  const planet = useRef<Mesh>(null);
  const velocity = useRef(new Vector3());
  const position = useRef(new Vector3());
  const hovered = useRef(false);
  const orbit = orbitalData[index % orbitalData.length];
  const color = useMemo(() => new Color(repository.languageColor), [repository.languageColor]);

  useFrame((state, delta) => {
    if (!group.current || !planet.current) return;
    const time = reducedMotion || paused ? orbit.phase : state.clock.elapsedTime * orbit.speed + orbit.phase;
    const target = new Vector3(
      Math.cos(time) * orbit.radius,
      Math.sin(time * 1.8) * orbit.radius * orbit.tilt,
      Math.sin(time) * orbit.radius
    );
    const pointerForce = new Vector3(state.pointer.x * 1.5, state.pointer.y * 0.8, 0).sub(target.clone().multiplyScalar(0.025));
    velocity.current.add(pointerForce.multiplyScalar(delta * 0.2));
    velocity.current.multiplyScalar(Math.exp(-delta * 3.8));
    position.current.lerp(target, 1 - Math.exp(-delta * 2.8)).addScaledVector(velocity.current, delta);
    group.current.position.copy(position.current);
    group.current.rotation.y += paused || reducedMotion ? 0 : delta * (0.18 + index * 0.035);
    const desiredScale = selected ? orbit.scale * 1.28 : hovered.current ? orbit.scale * 1.12 : orbit.scale;
    const scale = MathUtils.damp(planet.current.scale.x, desiredScale, 6, delta);
    planet.current.scale.setScalar(scale);
  });

  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(repository.id);
  };

  return (
    <group ref={group}>
      <Float speed={paused ? 0 : 1.2 + index * 0.1} rotationIntensity={0.14} floatIntensity={0.18}>
        <mesh
          ref={planet}
          onClick={select}
          onPointerEnter={(event) => { event.stopPropagation(); hovered.current = true; document.body.style.cursor = "pointer"; }}
          onPointerLeave={() => { hovered.current = false; document.body.style.cursor = "default"; }}
        >
          <icosahedronGeometry args={[1, 5]} />
          <meshPhysicalMaterial
            color={repository.activity === "frozen" ? "#3f526b" : color}
            emissive={color}
            emissiveIntensity={selected ? 1.15 : repository.activity === "active" ? 0.52 : 0.24}
            roughness={repository.activity === "frozen" ? 0.82 : 0.34}
            metalness={0.18}
            clearcoat={0.72}
            clearcoatRoughness={0.2}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.6, 0.25, 0]} scale={selected ? 1.62 : 1.45}>
          <torusGeometry args={[1, 0.012, 8, 128]} />
          <meshBasicMaterial color={color} transparent opacity={selected ? 0.65 : 0.2} blending={AdditiveBlending} />
        </mesh>
        {Array.from({ length: Math.min(3, Math.ceil(repository.pullRequests / 12)) }, (_, satelliteIndex) => (
          <Satellite key={satelliteIndex} color={repository.languageColor} index={satelliteIndex} />
        ))}
        <CommitField color={repository.languageColor} count={Math.min(90, Math.round(repository.commits / 3))} active={selected} />
        {selected && (
          <Billboard position={[0, 1.8, 0]}>
            <mesh scale={[1.35, 0.025, 1]}>
              <planeGeometry />
              <meshBasicMaterial color={color} transparent opacity={0.7} />
            </mesh>
          </Billboard>
        )}
      </Float>
    </group>
  );
}

function ForgeCore({ paused }: { paused: boolean }) {
  const core = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (core.current && !paused) core.current.rotation.y += delta * 0.08;
  });

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.45, 3]} />
        <meshPhysicalMaterial color="#15153b" emissive="#6858ff" emissiveIntensity={1.8} wireframe roughness={0.22} />
      </mesh>
      <pointLight color="#806cff" intensity={24} distance={18} decay={2} />
      <Sparkles count={70} scale={5} size={2.2} speed={paused ? 0 : 0.24} color="#b8acff" opacity={0.72} />
    </group>
  );
}

function SceneContent(props: GalaxySceneProps) {
  return (
    <>
      <color attach="background" args={["#03040a"]} />
      <fog attach="fog" args={["#03040a", 11, 32]} />
      <ambientLight intensity={0.16} />
      <directionalLight position={[6, 7, 9]} color="#9eaeff" intensity={2.8} />
      <Stars radius={70} depth={38} count={props.reducedMotion ? 500 : 2200} factor={3.2} saturation={0.25} fade speed={props.paused ? 0 : 0.32} />
      <Sparkles count={props.reducedMotion ? 40 : 180} scale={[30, 16, 18]} size={1.3} speed={props.paused ? 0 : 0.12} color="#6f7dff" opacity={0.35} />
      <ForgeCore paused={props.paused} />
      {orbitalData.map((orbit, index) => <OrbitPath key={index} radius={orbit.radius} tilt={orbit.tilt} />)}
      {props.repositories.map((repository, index) => (
        <RepositoryPlanet
          key={repository.id}
          repository={repository}
          index={index}
          selected={repository.id === props.selectedId}
          paused={props.paused}
          reducedMotion={props.reducedMotion}
          onSelect={props.onSelect}
        />
      ))}
      <CameraRig entered={props.entered} selectedId={props.selectedId} reducedMotion={props.reducedMotion} repositories={props.repositories} />
      {props.entered && (
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          minDistance={8}
          maxDistance={30}
          minPolarAngle={Math.PI * 0.2}
          maxPolarAngle={Math.PI * 0.8}
          autoRotate={false}
          makeDefault
        />
      )}
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={1.45} luminanceThreshold={0.32} luminanceSmoothing={0.5} />
        <Noise opacity={0.025} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette eskil={false} offset={0.15} darkness={0.88} />
      </EffectComposer>
    </>
  );
}

export function GalaxyScene(props: GalaxySceneProps) {
  return (
    <Canvas
      className="galaxy-canvas"
      camera={{ position: [0, 1.2, 24], fov: 50, near: 0.1, far: 100 }}
      dpr={[1, 1.7]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      onPointerMissed={() => props.onSelect(props.repositories[0]?.id ?? "")}
    >
      <Suspense fallback={null}><SceneContent {...props} /></Suspense>
    </Canvas>
  );
}
