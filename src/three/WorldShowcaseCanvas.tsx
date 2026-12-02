import {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Canvas, useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {WorldDefinition} from '../types/portfolio';
import {StudioEnvironment} from './StudioEnvironment';
import {createStarSpriteTexture} from './proceduralTextures';

interface WorldShowcaseCanvasProps {
  world: WorldDefinition;
  isSoftwareGl: boolean;
}

const _pulsePos = new THREE.Vector3();
const _pulseDummy = new THREE.Object3D();

function FocusedNeuralSpecimen({world, isSoftwareGl}: WorldShowcaseCanvasProps) {
  const somaInstancedRef = useRef<THREE.InstancedMesh>(null);
  const pulseInstancedRef = useRef<THREE.InstancedMesh>(null);
  const starSprite = useMemo(() => createStarSpriteTexture(), []);

  // Build deterministic domain-tuned neural / computational manifold
  const specimen = useMemo(() => {
    const seed = world.id.length * 1.7;
    const nodeCount = 34;
    const nodes: THREE.Vector3[] = [];
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < nodeCount; i++) {
      const t = (i + 1) / nodeCount;
      const angle = i * 2.39996323 + seed;
      const radius = 0.55 + Math.pow(t, 0.72) * 1.65;
      const x = Math.cos(angle) * radius * 1.1;
      const y = Math.sin(angle * 0.9 + seed) * radius * 0.78;
      const z = Math.sin(angle * 1.35) * radius * 0.85;
      const v = new THREE.Vector3(x, y, z);
      nodes.push(v);
      dummy.position.copy(v);
      dummy.scale.setScalar(0.65 + (i % 4) * 0.16);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
    }

    const curves: {curve: THREE.CatmullRomCurve3; speed: number; offset: number}[] = [];
    const pts: number[] = [];

    for (let i = 0; i < 14; i++) {
      const target = nodes[i];
      const mid = target
        .clone()
        .multiplyScalar(0.5)
        .add(new THREE.Vector3(Math.sin(i + seed) * 0.22, Math.cos(i) * 0.18, 0.12));
      curves.push({
        curve: new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), mid, target]),
        speed: 0.18 + (i % 4) * 0.035,
        offset: (i * 0.21) % 1,
      });
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 1.35) {
          pts.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
        }
      }
    }

    const filamentGeo = new THREE.BufferGeometry();
    filamentGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));

    const tubeGeos = curves.map((c) => new THREE.TubeGeometry(c.curve, 16, 0.013, 6, false));
    const mergedTubes = mergeGeometries(tubeGeos, false);
    tubeGeos.forEach((g) => g.dispose());

    return {matrices, curves, filamentGeo, mergedTubes};
  }, [world.id]);

  useEffect(() => {
    const mesh = somaInstancedRef.current;
    if (!mesh) return;
    specimen.matrices.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [specimen]);

  useEffect(() => {
    return () => {
      starSprite.dispose();
      specimen.filamentGeo.dispose();
      specimen.mergedTubes?.dispose();
    };
  }, [starSprite, specimen]);

  const depthDots = useMemo(() => {
    const count = isSoftwareGl ? 90 : 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 8 + ((i * 11.7) % 14);
      const t = i * 2.3999632;
      const p = Math.acos(1 - (2 * ((i % 47) + 0.5)) / 47);
      arr[i * 3] = r * Math.sin(p) * Math.cos(t);
      arr[i * 3 + 1] = r * Math.cos(p) * 0.7;
      arr[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
    }
    return arr;
  }, [isSoftwareGl]);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    const pulseMesh = pulseInstancedRef.current;
    if (!pulseMesh) return;

    for (let i = 0; i < specimen.curves.length; i++) {
      const c = specimen.curves[i];
      const t = (elapsed * c.speed + c.offset) % 1;
      c.curve.getPointAt(t, _pulsePos);
      _pulseDummy.position.copy(_pulsePos);
      _pulseDummy.scale.setScalar(0.35 + Math.sin(t * Math.PI) * 0.85);
      _pulseDummy.updateMatrix();
      pulseMesh.setMatrixAt(i, _pulseDummy.matrix);
    }
    pulseMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <StudioEnvironment fogDensity={0.025} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.06}
      />

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[depthDots, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          map={starSprite}
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#DCE3FA"
        />
      </points>

      <group>
        {/* Restrained Nucleus */}
        <mesh>
          <icosahedronGeometry args={[0.28, 2]} />
          <meshPhysicalMaterial
            color="#11193A"
            roughness={0.25}
            metalness={0.62}
            clearcoat={0.85}
            emissive={world.accentHex}
            emissiveIntensity={0.28}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.14, 1]} />
          <meshStandardMaterial
            color="#F1F2FF"
            emissive={world.secondaryHex}
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>

        {specimen.mergedTubes && (
          <mesh geometry={specimen.mergedTubes}>
            <meshStandardMaterial color="#233064" metalness={0.72} roughness={0.34} />
          </mesh>
        )}

        <lineSegments geometry={specimen.filamentGeo}>
          <lineBasicMaterial color={world.accentHex} transparent opacity={0.42} />
        </lineSegments>

        <instancedMesh ref={somaInstancedRef} args={[undefined, undefined, specimen.matrices.length]}>
          <icosahedronGeometry args={[0.064, 2]} />
          <meshStandardMaterial
            color="#DCE3FA"
            metalness={0.48}
            roughness={0.3}
            emissive="#1D2A5C"
            emissiveIntensity={0.3}
          />
        </instancedMesh>

        <instancedMesh ref={pulseInstancedRef} args={[undefined, undefined, specimen.curves.length]}>
          <sphereGeometry args={[0.038, 10, 10]} />
          <meshBasicMaterial color={world.secondaryHex} />
        </instancedMesh>
      </group>
    </>
  );
}

export function WorldShowcaseCanvas({world, isSoftwareGl}: WorldShowcaseCanvasProps) {
  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 1.75]}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      camera={{fov: 42, near: 0.1, far: 80, position: [0.4, 0.85, 5.2]}}
      className="h-full w-full"
    >
      <FocusedNeuralSpecimen world={world} isSoftwareGl={isSoftwareGl} />
    </Canvas>
  );
}
