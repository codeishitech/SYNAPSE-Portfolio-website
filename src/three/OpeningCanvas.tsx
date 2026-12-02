import {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Canvas, useFrame, useThree} from '@react-three/fiber';
import gsap from 'gsap';
import {StudioEnvironment} from './StudioEnvironment';
import {createStarSpriteTexture} from './proceduralTextures';

interface OpeningSceneProps {
  isSoftwareGl: boolean;
  onSequenceStage?: (stage: 'dark' | 'stars' | 'neural' | 'identity') => void;
  onComplete: () => void;
}

const _pulsePos = new THREE.Vector3();
const _pulseDummy = new THREE.Object3D();

function NeuralIntroRig({
  isSoftwareGl,
  onSequenceStage,
  onComplete,
}: OpeningSceneProps) {
  const {camera} = useThree();
  const neuralGroupRef = useRef<THREE.Group>(null);
  const pulseInstancedRef = useRef<THREE.InstancedMesh>(null);
  const somaMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const depthCount = isSoftwareGl ? 160 : 380;
  const starSprite = useMemo(() => createStarSpriteTexture(), []);

  useEffect(() => {
    return () => {
      starSprite.dispose();
    };
  }, [starSprite]);

  const depthPositions = useMemo(() => {
    const arr = new Float32Array(depthCount * 3);
    for (let i = 0; i < depthCount; i++) {
      const r = 5 + ((i * 19.7) % 24);
      const theta = i * 2.3999632;
      const z = 20 - ((i / depthCount) * 38);
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.sin(theta) * r * 0.65;
      arr[i * 3 + 2] = z;
    }
    return arr;
  }, [depthCount]);

  // Organic dendritic cortical manifold
  const network = useMemo(() => {
    const count = 46;
    const dummy = new THREE.Object3D();
    const matrices: THREE.Matrix4[] = [];
    const positions: THREE.Vector3[] = [];
    const curves: {curve: THREE.CatmullRomCurve3; speed: number; offset: number}[] = [];

    for (let i = 0; i < count; i++) {
      const goldenAngle = i * 2.39996323;
      const r = 0.75 + Math.pow((i + 1) / count, 0.72) * 2.25;
      const x = Math.cos(goldenAngle) * r * 1.15;
      const y = Math.sin(goldenAngle * 0.9 + (i % 3) * 0.5) * r * 0.76;
      const z = Math.sin(goldenAngle * 1.4) * r * 0.8;
      const vec = new THREE.Vector3(x, y, z);
      positions.push(vec);
      dummy.position.copy(vec);
      dummy.scale.setScalar(0.65 + (i % 4) * 0.16);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());

      if (i < 16) {
        const mid = vec
          .clone()
          .multiplyScalar(0.5)
          .add(new THREE.Vector3(Math.sin(i) * 0.25, Math.cos(i * 1.3) * 0.2, 0.15));
        curves.push({
          curve: new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), mid, vec]),
          speed: 0.22 + (i % 4) * 0.04,
          offset: (i * 0.17) % 1,
        });
      }
    }

    const pts: number[] = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        if (positions[i].distanceTo(positions[j]) < 1.68) {
          pts.push(
            positions[i].x,
            positions[i].y,
            positions[i].z,
            positions[j].x,
            positions[j].y,
            positions[j].z,
          );
        }
      }
    }
    const axonLineGeo = new THREE.BufferGeometry();
    axonLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));

    const tubeGeos = curves.map((c) => new THREE.TubeGeometry(c.curve, 18, 0.012, 6, false));
    const mergedTubes = mergeGeometries(tubeGeos, false);
    tubeGeos.forEach((g) => g.dispose());

    return {matrices, curves, axonLineGeo, mergedTubes};
  }, []);

  const nodesInstancedRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = nodesInstancedRef.current;
    if (!mesh) return;
    network.matrices.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [network]);

  useEffect(() => {
    return () => {
      network.axonLineGeo.dispose();
      network.mergedTubes?.dispose();
    };
  }, [network]);

  const stageCbRef = useRef(onSequenceStage);
  const completeCbRef = useRef(onComplete);
  stageCbRef.current = onSequenceStage;
  completeCbRef.current = onComplete;

  // GSAP coordinated cinematic camera glide (~4.6s total)
  useEffect(() => {
    camera.position.set(0, 0.55, 22);
    camera.lookAt(0, 0, 0);

    const tl = gsap.timeline({
      onComplete: () => {
        completeCbRef.current();
      },
    });

    stageCbRef.current?.('dark');

    tl.call(() => stageCbRef.current?.('stars'), [], 0.3)
      .to(
        camera.position,
        {
          z: 8.6,
          y: 0.15,
          duration: 2.2,
          ease: 'power2.inOut',
        },
        0.2,
      )
      .call(() => stageCbRef.current?.('neural'), [], 1.45);

    if (neuralGroupRef.current) {
      neuralGroupRef.current.scale.setScalar(0.5);
      tl.to(
        neuralGroupRef.current.scale,
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.9,
          ease: 'power3.out',
        },
        1.0,
      );
    }

    if (somaMatRef.current) {
      tl.to(
        somaMatRef.current,
        {
          emissiveIntensity: 0.45,
          duration: 1.5,
          ease: 'power2.out',
        },
        1.3,
      );
    }

    tl.call(() => stageCbRef.current?.('identity'), [], 2.3)
      .to(
        camera.position,
        {
          z: 7.2,
          duration: 1.7,
          ease: 'power2.out',
        },
        2.4,
      )
      .to({}, {duration: 0.7});

    return () => {
      tl.kill();
    };
  }, [camera]);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    if (neuralGroupRef.current) {
      // Calm gentle drift rather than continuous spinning
      neuralGroupRef.current.rotation.y = Math.sin(elapsed * 0.25) * 0.14;
    }

    const pulseMesh = pulseInstancedRef.current;
    if (pulseMesh) {
      for (let i = 0; i < network.curves.length; i++) {
        const c = network.curves[i];
        const t = (elapsed * c.speed + c.offset) % 1;
        c.curve.getPointAt(t, _pulsePos);
        _pulseDummy.position.copy(_pulsePos);
        _pulseDummy.scale.setScalar(0.4 + Math.sin(t * Math.PI) * 0.75);
        _pulseDummy.updateMatrix();
        pulseMesh.setMatrixAt(i, _pulseDummy.matrix);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <StudioEnvironment fogDensity={0.028} />

      {/* Subtle Depth Micro-Nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[depthPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          map={starSprite}
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#DCE3FA"
        />
      </points>

      {/* Restrained Neural Core & Dendritic Arbor */}
      <group ref={neuralGroupRef}>
        <mesh>
          <icosahedronGeometry args={[0.35, 2]} />
          <meshPhysicalMaterial
            ref={somaMatRef}
            color="#131B3E"
            emissive="#35DDF5"
            emissiveIntensity={0.15}
            metalness={0.62}
            roughness={0.26}
            clearcoat={0.85}
          />
        </mesh>

        {network.mergedTubes && (
          <mesh geometry={network.mergedTubes}>
            <meshStandardMaterial color="#233064" metalness={0.7} roughness={0.35} />
          </mesh>
        )}

        <instancedMesh ref={nodesInstancedRef} args={[undefined, undefined, 46]}>
          <icosahedronGeometry args={[0.068, 2]} />
          <meshStandardMaterial
            color="#E4E9FF"
            emissive="#35DDF5"
            emissiveIntensity={0.35}
            roughness={0.28}
            metalness={0.45}
          />
        </instancedMesh>

        <lineSegments geometry={network.axonLineGeo}>
          <lineBasicMaterial color="#3A4B88" transparent opacity={0.46} />
        </lineSegments>

        <instancedMesh ref={pulseInstancedRef} args={[undefined, undefined, network.curves.length]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshBasicMaterial color="#D4F4FF" />
        </instancedMesh>
      </group>
    </>
  );
}

export function OpeningCanvas({
  isSoftwareGl,
  onSequenceStage,
  onComplete,
}: OpeningSceneProps) {
  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 1.75]}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      camera={{fov: 46, near: 0.1, far: 110, position: [0, 0.55, 22]}}
      className="h-full w-full"
    >
      <NeuralIntroRig
        isSoftwareGl={isSoftwareGl}
        onSequenceStage={onSequenceStage}
        onComplete={onComplete}
      />
    </Canvas>
  );
}
