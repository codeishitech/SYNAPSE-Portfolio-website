import {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {StudioEnvironment} from './StudioEnvironment';
import {createStarSpriteTexture} from './proceduralTextures';

interface HeroSceneProps {
  isSoftwareGl: boolean;
  isMobile: boolean;
}

interface AxonPath {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  isCyan: boolean;
}

const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _pulsePos = new THREE.Vector3();
const _pulseDummy = new THREE.Object3D();

function buildNeuralArchitecture(nodeCount: number) {
  const nodes: THREE.Vector3[] = [];
  const nodeScales: number[] = [];

  // Central restrained nucleus hub
  nodes.push(new THREE.Vector3(0, 0, 0));
  nodeScales.push(1.0);

  // Asymmetric organic 3D cortical manifold layers (non-spherical depth volume)
  for (let i = 1; i < nodeCount; i++) {
    const t = i / nodeCount;
    const goldenAngle = i * 2.39996323;
    const layer = i % 3;
    const radialSpread = 0.72 + Math.pow(t, 0.72) * 2.55;

    // Asymmetric cortical arbor envelope: wider horizontally & deeper along Z
    const x = Math.cos(goldenAngle) * radialSpread * (1.12 + (layer === 0 ? 0.18 : -0.08));
    const y = Math.sin(goldenAngle * 0.86 + layer * 0.7) * radialSpread * 0.74 + Math.cos(i * 1.1) * 0.25;
    const z = Math.sin(goldenAngle * 1.35 + layer) * radialSpread * 0.78 - 0.15;

    nodes.push(new THREE.Vector3(x, y, z));
    nodeScales.push(0.55 + ((i * 7) % 5) * 0.14);
  }

  // Build primary curved axonal pathways & fine branching dendrites
  const primaryPaths: AxonPath[] = [];
  const branchSegments: number[] = [];
  const branchColors: number[] = [];

  const colorSlate = new THREE.Color('#2D3B72');
  const colorCyan = new THREE.Color('#35DDF5');
  const colorViolet = new THREE.Color('#725BFF');

  // 1. Connect core to inner relay hubs with organic CatmullRomCurve3 tracts
  for (let i = 1; i < Math.min(13, nodes.length); i++) {
    const start = nodes[0];
    const end = nodes[i];
    const mid = start
      .clone()
      .lerp(end, 0.5)
      .add(
        new THREE.Vector3(
          Math.sin(i * 2.1) * 0.24,
          Math.cos(i * 1.7) * 0.22,
          Math.sin(i * 3.1) * 0.22,
        ),
      );
    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    primaryPaths.push({
      curve,
      speed: 0.16 + (i % 4) * 0.032,
      offset: (i * 0.19) % 1,
      isCyan: i % 3 !== 0,
    });
  }

  // 2. Connect neighboring neurons across layers to create branching cortical arbor
  for (let i = 1; i < nodes.length; i++) {
    const neighbors: {idx: number; dist: number}[] = [];
    for (let j = 1; j < nodes.length; j++) {
      if (i === j) continue;
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < 1.65) {
        neighbors.push({idx: j, dist: d});
      }
    }
    neighbors.sort((a, b) => a.dist - b.dist);

    const maxLinks = i < 16 ? 3 : 2;
    for (let k = 0; k < Math.min(maxLinks, neighbors.length); k++) {
      const targetIdx = neighbors[k].idx;
      if (targetIdx < i) continue;

      const a = nodes[i];
      const b = nodes[targetIdx];

      if (primaryPaths.length < 28 && neighbors[k].dist > 0.72) {
        const mid = a
          .clone()
          .lerp(b, 0.5)
          .add(
            new THREE.Vector3(
              Math.cos(i + targetIdx) * 0.16,
              Math.sin(i * 0.8 + k) * 0.16,
              Math.cos(targetIdx * 1.1) * 0.16,
            ),
          );
        primaryPaths.push({
          curve: new THREE.CatmullRomCurve3([a, mid, b]),
          speed: 0.14 + ((i + k) % 5) * 0.028,
          offset: ((i * 0.13 + k * 0.37) % 1),
          isCyan: (i + k) % 4 !== 0,
        });
      } else {
        // Fine branching filament segment
        branchSegments.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const col =
          (i + targetIdx) % 7 === 0
            ? colorCyan
            : (i + targetIdx) % 11 === 0
              ? colorViolet
              : colorSlate;
        branchColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
      }
    }
  }

  // Merge slim axonal tubes into one draw call for realistic specular depth
  const tubeGeos = primaryPaths.map((p, idx) =>
    new THREE.TubeGeometry(p.curve, 20, idx < 12 ? 0.014 : 0.01, 6, false),
  );
  const mergedTubeGeo = mergeGeometries(tubeGeos, false);
  tubeGeos.forEach((g) => g.dispose());

  const filamentGeo = new THREE.BufferGeometry();
  filamentGeo.setAttribute('position', new THREE.Float32BufferAttribute(branchSegments, 3));
  filamentGeo.setAttribute('color', new THREE.Float32BufferAttribute(branchColors, 3));

  return {
    nodes,
    nodeScales,
    primaryPaths,
    mergedTubeGeo,
    filamentGeo,
  };
}

function HeroNeuralManifold({isSoftwareGl, isMobile}: HeroSceneProps) {
  const {camera} = useThree();
  const rigRef = useRef<THREE.Group>(null);
  const somaMeshRef = useRef<THREE.InstancedMesh>(null);
  const terminalMeshRef = useRef<THREE.InstancedMesh>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

  const nodeCount = isSoftwareGl || isMobile ? 42 : 62;
  const ambientDotCount = isSoftwareGl || isMobile ? 120 : 260;

  const starSprite = useMemo(() => createStarSpriteTexture(), []);
  const architecture = useMemo(() => buildNeuralArchitecture(nodeCount), [nodeCount]);

  useEffect(() => {
    return () => {
      starSprite.dispose();
      architecture.mergedTubeGeo?.dispose();
      architecture.filamentGeo.dispose();
    };
  }, [starSprite, architecture]);

  // Subtle background synaptic field points (low opacity, static depth backdrop)
  const fieldPositions = useMemo(() => {
    const arr = new Float32Array(ambientDotCount * 3);
    for (let i = 0; i < ambientDotCount; i++) {
      const r = 6 + ((i * 15.9) % 18);
      const theta = i * 2.3999632;
      const phi = Math.acos(1 - (2 * ((i % 67) + 0.5)) / 67);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta) + 1.5;
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 6.5;
    }
    return arr;
  }, [ambientDotCount]);

  // Populate soma & synaptic terminal instances once
  useEffect(() => {
    const somaMesh = somaMeshRef.current;
    const termMesh = terminalMeshRef.current;
    if (!somaMesh || !termMesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 1; i < architecture.nodes.length; i++) {
      const idx = i - 1;
      const pos = architecture.nodes[i];
      const sc = architecture.nodeScales[i];

      dummy.position.copy(pos);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      somaMesh.setMatrixAt(idx, dummy.matrix);

      // Fine synaptic collar / terminal
      dummy.scale.setScalar(sc * 1.45);
      dummy.updateMatrix();
      termMesh.setMatrixAt(idx, dummy.matrix);
    }
    somaMesh.instanceMatrix.needsUpdate = true;
    somaMesh.computeBoundingSphere();
    termMesh.instanceMatrix.needsUpdate = true;
    termMesh.computeBoundingSphere();
  }, [architecture]);

  // Set initial wide camera position for smooth cinematic glide into composition
  useEffect(() => {
    camera.position.set(isMobile ? 0.4 : 1.0, 0.7, isMobile ? 11.4 : 10.6);
  }, [camera, isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    // Smooth damped camera choreography & subtle pointer parallax (no continuous object spin)
    const baseCamX = isMobile ? 0 : 0.15;
    const baseCamY = isMobile ? 0.15 : 0.22;
    const baseCamZ = isMobile ? 9.6 : 8.55;

    _camTargetPos.set(
      baseCamX + state.pointer.x * 0.28,
      baseCamY + state.pointer.y * 0.18,
      baseCamZ,
    );

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 2.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 2.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 2.0, dt);

    _lookTarget.set(isMobile ? 0 : 1.35, isMobile ? 0.4 : 0.05, 0);
    camera.lookAt(_lookTarget);

    // Extremely subtle resting breath on the manifold (no spinning)
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        -0.18 + state.pointer.x * 0.08 + Math.sin(elapsed * 0.25) * 0.03,
        2.5,
        dt,
      );
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        0.08 - state.pointer.y * 0.05,
        2.5,
        dt,
      );
    }

    // Restrained luminous core breathing
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 1.6 + Math.sin(elapsed * 1.4) * 0.25;
    }

    // Intentional electrical signal propagation along curved axonal pathways
    const pulseMesh = pulseMeshRef.current;
    if (pulseMesh) {
      const paths = architecture.primaryPaths;
      for (let i = 0; i < paths.length; i++) {
        const p = paths[i];
        const progress = (elapsed * p.speed + p.offset) % 1;
        p.curve.getPointAt(progress, _pulsePos);

        // Smooth fade in/out near soma origin & synaptic terminal
        const envelope = Math.sin(progress * Math.PI);
        _pulseDummy.position.copy(_pulsePos);
        _pulseDummy.scale.setScalar(0.35 + envelope * 0.85);
        _pulseDummy.updateMatrix();
        pulseMesh.setMatrixAt(i, _pulseDummy.matrix);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const somaCount = architecture.nodes.length - 1;
  const pulseCount = architecture.primaryPaths.length;

  return (
    <>
      <StudioEnvironment fogDensity={0.03} />

      {/* Restrained depth micro-nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fieldPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.11}
          map={starSprite}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#DCE3FA"
        />
      </points>

      <group
        ref={rigRef}
        position={[isMobile ? 0 : 2.3, isMobile ? 0.85 : 0.05, 0]}
        scale={isMobile ? 0.72 : 0.96}
      >
        {/* Restrained Luminous Nucleus Core (multi-part, non-planetary) */}
        <mesh>
          <icosahedronGeometry args={[0.32, 2]} />
          <meshPhysicalMaterial
            color="#101836"
            roughness={0.22}
            metalness={0.65}
            clearcoat={0.85}
            emissive="#35DDF5"
            emissiveIntensity={0.28}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.17, 1]} />
          <meshStandardMaterial
            color="#F1F2FF"
            emissive="#AEEFFF"
            emissiveIntensity={0.95}
            roughness={0.18}
          />
        </mesh>
        <pointLight ref={coreLightRef} position={[0, 0, 0]} intensity={1.7} distance={7.5} color="#7CCEF5" />

        {/* Curved Axonal Tracts (Brushed Deep Navy Steel) */}
        {architecture.mergedTubeGeo && (
          <mesh geometry={architecture.mergedTubeGeo}>
            <meshStandardMaterial
              color="#222E5F"
              metalness={0.72}
              roughness={0.35}
              emissive="#131C3F"
              emissiveIntensity={0.35}
            />
          </mesh>
        )}

        {/* Fine Branching Dendritic Connections */}
        <lineSegments geometry={architecture.filamentGeo}>
          <lineBasicMaterial vertexColors transparent opacity={0.5} />
        </lineSegments>

        {/* Interconnected Neuron Somata */}
        <instancedMesh ref={somaMeshRef} args={[undefined, undefined, somaCount]}>
          <icosahedronGeometry args={[0.068, 2]} />
          <meshStandardMaterial
            color="#DCE3FA"
            metalness={0.48}
            roughness={0.32}
            emissive="#25346B"
            emissiveIntensity={0.35}
          />
        </instancedMesh>

        {/* Subtle Synaptic Halo Collars */}
        <instancedMesh ref={terminalMeshRef} args={[undefined, undefined, somaCount]}>
          <icosahedronGeometry args={[0.072, 1]} />
          <meshBasicMaterial
            color="#35DDF5"
            wireframe
            transparent
            opacity={0.18}
          />
        </instancedMesh>

        {/* Traveling Electrical Signal Impulses */}
        <instancedMesh ref={pulseMeshRef} args={[undefined, undefined, pulseCount]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshBasicMaterial color="#CFEFFF" />
        </instancedMesh>
      </group>
    </>
  );
}

export function HeroCanvas({isSoftwareGl, isMobile}: HeroSceneProps) {
  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 1.75]}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      camera={{fov: 44, near: 0.1, far: 90, position: [0.6, 0.65, 10.6]}}
      className="h-full w-full"
    >
      <HeroNeuralManifold isSoftwareGl={isSoftwareGl} isMobile={isMobile} />
    </Canvas>
  );
}
