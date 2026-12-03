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
  startIdx: number;
  endIdx: number;
  speed: number;
  offset: number;
  isCyan: boolean;
}

interface FilamentLink {
  nodeA: number;
  nodeB: number;
  baseR: number;
  baseG: number;
  baseB: number;
}

const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _pulsePos = new THREE.Vector3();
const _pulseDummy = new THREE.Object3D();
const _nodeDummy = new THREE.Object3D();
const _nodeColor = new THREE.Color();
const _baseSomaColor = new THREE.Color('#DCE3FA');
const _cyanPulseColor = new THREE.Color('#35DDF5');
const _violetPulseColor = new THREE.Color('#8E7BFF');
const _pulseColor = new THREE.Color();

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

    const x = Math.cos(goldenAngle) * radialSpread * (1.12 + (layer === 0 ? 0.18 : -0.08));
    const y =
      Math.sin(goldenAngle * 0.86 + layer * 0.7) * radialSpread * 0.74 +
      Math.cos(i * 1.1) * 0.25;
    const z = Math.sin(goldenAngle * 1.35 + layer) * radialSpread * 0.78 - 0.15;

    nodes.push(new THREE.Vector3(x, y, z));
    nodeScales.push(0.55 + ((i * 7) % 5) * 0.14);
  }

  const primaryPaths: AxonPath[] = [];
  const branchSegments: number[] = [];
  const branchColors: number[] = [];
  const filamentLinks: FilamentLink[] = [];

  const colorSlate = new THREE.Color('#2B396E');
  const colorCyan = new THREE.Color('#2C9AB5');
  const colorViolet = new THREE.Color('#5A46CC');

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
      startIdx: 0,
      endIdx: i,
      speed: 0.15 + (i % 5) * 0.032,
      offset: (i * 0.23) % 1,
      isCyan: i % 3 !== 0,
    });
  }

  // 2. Connect neighboring neurons across layers to create branching cortical arbor
  for (let i = 1; i < nodes.length; i++) {
    const neighbors: {idx: number; dist: number}[] = [];
    for (let j = 1; j < nodes.length; j++) {
      if (i === j) continue;
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < 1.68) {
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

      if (primaryPaths.length < 30 && neighbors[k].dist > 0.72) {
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
          startIdx: i,
          endIdx: targetIdx,
          speed: 0.13 + ((i + k) % 6) * 0.026,
          offset: (i * 0.17 + k * 0.41) % 1,
          isCyan: (i + k) % 4 !== 0,
        });
      } else {
        branchSegments.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const col =
          (i + targetIdx) % 7 === 0
            ? colorCyan
            : (i + targetIdx) % 11 === 0
              ? colorViolet
              : colorSlate;
        branchColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
        filamentLinks.push({
          nodeA: i,
          nodeB: targetIdx,
          baseR: col.r,
          baseG: col.g,
          baseB: col.b,
        });
      }
    }
  }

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
    filamentLinks,
    mergedTubeGeo,
    filamentGeo,
  };
}

function HeroNeuralManifold({isSoftwareGl, isMobile}: HeroSceneProps) {
  const {camera} = useThree();
  const rigRef = useRef<THREE.Group>(null);
  const nearBackdropRef = useRef<THREE.Points>(null);
  const farBackdropRef = useRef<THREE.Points>(null);
  const somaMeshRef = useRef<THREE.InstancedMesh>(null);
  const terminalMeshRef = useRef<THREE.InstancedMesh>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const coreShellMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const nodeCount = isSoftwareGl || isMobile ? 42 : 64;
  const nearDotCount = isSoftwareGl || isMobile ? 55 : 120;
  const farDotCount = isSoftwareGl || isMobile ? 65 : 150;

  const starSprite = useMemo(() => createStarSpriteTexture(), []);
  const architecture = useMemo(() => buildNeuralArchitecture(nodeCount), [nodeCount]);

  // Per-node synaptic excitation energy (no React state re-renders inside loop)
  const nodeEnergy = useMemo(() => new Float32Array(nodeCount), [nodeCount]);
  const prevProgress = useMemo(
    () => new Float32Array(architecture.primaryPaths.length).fill(-1),
    [architecture.primaryPaths.length],
  );

  useEffect(() => {
    return () => {
      starSprite.dispose();
      architecture.mergedTubeGeo?.dispose();
      architecture.filamentGeo.dispose();
    };
  }, [starSprite, architecture]);

  // Layered depth backdrops for subtle parallax
  const {nearPositions, farPositions} = useMemo(() => {
    const nearArr = new Float32Array(nearDotCount * 3);
    for (let i = 0; i < nearDotCount; i++) {
      const r = 4.2 + ((i * 9.3) % 7.5);
      const theta = i * 2.3999632;
      const phi = Math.acos(1 - (2 * ((i % 43) + 0.5)) / 43);
      nearArr[i * 3] = r * Math.sin(phi) * Math.cos(theta) + 1.4;
      nearArr[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      nearArr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2.4;
    }

    const farArr = new Float32Array(farDotCount * 3);
    for (let i = 0; i < farDotCount; i++) {
      const r = 9.5 + ((i * 15.7) % 14);
      const theta = i * 2.3999632 + 1.1;
      const phi = Math.acos(1 - (2 * ((i % 61) + 0.5)) / 61);
      farArr[i * 3] = r * Math.sin(phi) * Math.cos(theta) + 0.8;
      farArr[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      farArr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 9.0;
    }
    return {nearPositions: nearArr, farPositions: farArr};
  }, [nearDotCount, farDotCount]);

  // Populate soma, synaptic terminal, and pulse instance colors once
  useEffect(() => {
    const somaMesh = somaMeshRef.current;
    const termMesh = terminalMeshRef.current;
    const pulseMesh = pulseMeshRef.current;
    if (!somaMesh || !termMesh || !pulseMesh) return;

    for (let i = 1; i < architecture.nodes.length; i++) {
      const idx = i - 1;
      const pos = architecture.nodes[i];
      const sc = architecture.nodeScales[i];

      _nodeDummy.position.copy(pos);
      _nodeDummy.scale.setScalar(sc);
      _nodeDummy.updateMatrix();
      somaMesh.setMatrixAt(idx, _nodeDummy.matrix);
      somaMesh.setColorAt(idx, _baseSomaColor);

      _nodeDummy.scale.setScalar(sc * 1.45);
      _nodeDummy.updateMatrix();
      termMesh.setMatrixAt(idx, _nodeDummy.matrix);
    }
    somaMesh.instanceMatrix.needsUpdate = true;
    if (somaMesh.instanceColor) somaMesh.instanceColor.needsUpdate = true;
    somaMesh.computeBoundingSphere();

    termMesh.instanceMatrix.needsUpdate = true;
    termMesh.computeBoundingSphere();

    for (let i = 0; i < architecture.primaryPaths.length; i++) {
      const p = architecture.primaryPaths[i];
      _pulseColor.copy(p.isCyan ? _cyanPulseColor : _violetPulseColor);
      pulseMesh.setColorAt(i, _pulseColor);
    }
    if (pulseMesh.instanceColor) pulseMesh.instanceColor.needsUpdate = true;
  }, [architecture]);

  // Set initial wide camera position for smooth cinematic entry glide
  useEffect(() => {
    camera.position.set(isMobile ? 0.6 : 1.45, 0.95, isMobile ? 12.2 : 11.4);
  }, [camera, isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const scrollShift = typeof window !== 'undefined' ? Math.min(window.scrollY / 900, 1) : 0;

    // Choreographed camera flight: subtle breathing orbit + scroll depth + pointer parallax
    const breathX = Math.sin(elapsed * 0.22) * 0.16;
    const breathY = Math.cos(elapsed * 0.17) * 0.1;
    const baseCamX = (isMobile ? 0 : 0.16) + breathX;
    const baseCamY = (isMobile ? 0.15 : 0.2) + breathY - scrollShift * 0.45;
    const baseCamZ = (isMobile ? 9.6 : 8.45) + scrollShift * 1.1;

    _camTargetPos.set(
      baseCamX + state.pointer.x * 0.34,
      baseCamY + state.pointer.y * 0.22,
      baseCamZ,
    );

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 1.9, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 1.9, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 1.7, dt);

    _lookTarget.set(isMobile ? 0 : 1.32, isMobile ? 0.35 : 0.04 - scrollShift * 0.25, 0);
    camera.lookAt(_lookTarget);

    // Layered backdrop parallax at distinct depth speeds
    if (nearBackdropRef.current) {
      nearBackdropRef.current.position.x = THREE.MathUtils.damp(
        nearBackdropRef.current.position.x,
        -state.pointer.x * 0.28,
        2.0,
        dt,
      );
      nearBackdropRef.current.position.y = THREE.MathUtils.damp(
        nearBackdropRef.current.position.y,
        -state.pointer.y * 0.18 + scrollShift * 0.45,
        2.0,
        dt,
      );
    }
    if (farBackdropRef.current) {
      farBackdropRef.current.position.x = THREE.MathUtils.damp(
        farBackdropRef.current.position.x,
        -state.pointer.x * 0.1,
        1.8,
        dt,
      );
      farBackdropRef.current.position.y = THREE.MathUtils.damp(
        farBackdropRef.current.position.y,
        -state.pointer.y * 0.07 + scrollShift * 0.18,
        1.8,
        dt,
      );
    }

    // Subtle organic manifold response to pointer + depth scroll (never spinning)
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        -0.18 + state.pointer.x * 0.09 + Math.sin(elapsed * 0.24) * 0.035,
        2.3,
        dt,
      );
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        0.08 - state.pointer.y * 0.055 + scrollShift * 0.08,
        2.3,
        dt,
      );
    }

    // Decay existing per-node excitation naturally
    const decay = Math.exp(-dt * 2.5);
    for (let k = 0; k < nodeEnergy.length; k++) {
      nodeEnergy[k] *= decay;
    }

    // Propagate electrical signals along curved axonal pathways and trigger destination nodes on arrival
    const pulseMesh = pulseMeshRef.current;
    const paths = architecture.primaryPaths;
    if (pulseMesh) {
      for (let i = 0; i < paths.length; i++) {
        const p = paths[i];
        const progress = (elapsed * p.speed + p.offset) % 1;
        const prev = prevProgress[i];

        // Trigger arrival excitation when pulse completes a cycle or enters final terminal segment
        if (prev >= 0 && progress < prev) {
          nodeEnergy[p.endIdx] = Math.min(1, nodeEnergy[p.endIdx] + 0.92);
          nodeEnergy[p.startIdx] = Math.min(1, nodeEnergy[p.startIdx] + 0.3);
        } else if (progress > 0.92) {
          nodeEnergy[p.endIdx] = Math.min(1, Math.max(nodeEnergy[p.endIdx], (progress - 0.92) / 0.08 * 0.65));
        }
        prevProgress[i] = progress;

        p.curve.getPointAt(progress, _pulsePos);
        const envelope = Math.sin(progress * Math.PI);
        _pulseDummy.position.copy(_pulsePos);
        _pulseDummy.scale.setScalar(0.32 + envelope * 0.92);
        _pulseDummy.updateMatrix();
        pulseMesh.setMatrixAt(i, _pulseDummy.matrix);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
    }

    // Update central nucleus core glow organically with core excitation
    const corePulse = nodeEnergy[0];
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 1.55 + Math.sin(elapsed * 1.15) * 0.22 + corePulse * 0.85;
    }
    if (coreShellMatRef.current) {
      coreShellMatRef.current.emissiveIntensity = 0.26 + Math.sin(elapsed * 1.15) * 0.05 + corePulse * 0.22;
    }

    // Update excited neuron somata & halo collars only when signal reaches them
    const somaMesh = somaMeshRef.current;
    const termMesh = terminalMeshRef.current;
    if (somaMesh && termMesh) {
      for (let i = 1; i < architecture.nodes.length; i++) {
        const idx = i - 1;
        const e = nodeEnergy[i];
        const baseScale = architecture.nodeScales[i];
        const pos = architecture.nodes[i];

        _nodeDummy.position.copy(pos);
        _nodeDummy.scale.setScalar(baseScale * (1 + e * 0.42));
        _nodeDummy.updateMatrix();
        somaMesh.setMatrixAt(idx, _nodeDummy.matrix);

        _nodeColor.copy(_baseSomaColor).lerp(
          i % 3 === 0 ? _violetPulseColor : _cyanPulseColor,
          e * 0.9,
        );
        somaMesh.setColorAt(idx, _nodeColor);

        _nodeDummy.scale.setScalar(baseScale * (1.42 + e * 0.85));
        _nodeDummy.updateMatrix();
        termMesh.setMatrixAt(idx, _nodeDummy.matrix);
      }
      somaMesh.instanceMatrix.needsUpdate = true;
      if (somaMesh.instanceColor) somaMesh.instanceColor.needsUpdate = true;
      termMesh.instanceMatrix.needsUpdate = true;
    }

    // Progressive dendritic filament illumination driven by adjacent node excitation
    const colorAttr = architecture.filamentGeo.getAttribute('color') as THREE.BufferAttribute | undefined;
    if (colorAttr) {
      const links = architecture.filamentLinks;
      const arr = colorAttr.array as Float32Array;
      for (let i = 0; i < links.length; i++) {
        const l = links[i];
        const eA = nodeEnergy[l.nodeA];
        const eB = nodeEnergy[l.nodeB];
        const offset = i * 6;

        arr[offset] = Math.min(1, l.baseR + eA * 0.35);
        arr[offset + 1] = Math.min(1, l.baseG + eA * 0.58);
        arr[offset + 2] = Math.min(1, l.baseB + eA * 0.65);

        arr[offset + 3] = Math.min(1, l.baseR + eB * 0.35);
        arr[offset + 4] = Math.min(1, l.baseG + eB * 0.58);
        arr[offset + 5] = Math.min(1, l.baseB + eB * 0.65);
      }
      colorAttr.needsUpdate = true;
    }
  });

  const somaCount = architecture.nodes.length - 1;
  const pulseCount = architecture.primaryPaths.length;

  return (
    <>
      <StudioEnvironment fogDensity={0.03} animateRim={!isSoftwareGl} />

      {/* Near & Far Depth Parallax Micro-Fields */}
      <points ref={farBackdropRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          map={starSprite}
          transparent
          opacity={0.24}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#929AB5"
        />
      </points>

      <points ref={nearBackdropRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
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
        {/* Restrained Luminous Nucleus Core */}
        <mesh>
          <icosahedronGeometry args={[0.32, 2]} />
          <meshPhysicalMaterial
            ref={coreShellMatRef}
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
            emissiveIntensity={0.92}
            roughness={0.18}
          />
        </mesh>
        <pointLight
          ref={coreLightRef}
          position={[0, 0, 0]}
          intensity={1.65}
          distance={7.5}
          color="#7CCEF5"
        />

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

        {/* Fine Branching Dendritic Connections with Progressive Signal Illumination */}
        <lineSegments geometry={architecture.filamentGeo}>
          <lineBasicMaterial vertexColors transparent opacity={0.62} />
        </lineSegments>

        {/* Interconnected Neuron Somata (pulse cleanly when signals arrive) */}
        <instancedMesh ref={somaMeshRef} args={[undefined, undefined, somaCount]}>
          <icosahedronGeometry args={[0.068, 2]} />
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.44}
            roughness={0.3}
            emissive="#1B2858"
            emissiveIntensity={0.38}
          />
        </instancedMesh>

        {/* Subtle Synaptic Halo Collars */}
        <instancedMesh ref={terminalMeshRef} args={[undefined, undefined, somaCount]}>
          <icosahedronGeometry args={[0.072, 1]} />
          <meshBasicMaterial
            color="#35DDF5"
            wireframe
            transparent
            opacity={0.17}
          />
        </instancedMesh>

        {/* Traveling Electrical Signal Impulses */}
        <instancedMesh ref={pulseMeshRef} args={[undefined, undefined, pulseCount]}>
          <sphereGeometry args={[0.044, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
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
      camera={{fov: 44, near: 0.1, far: 90, position: [1.45, 0.95, 11.4]}}
      className="h-full w-full"
    >
      <HeroNeuralManifold isSoftwareGl={isSoftwareGl} isMobile={isMobile} />
    </Canvas>
  );
}
