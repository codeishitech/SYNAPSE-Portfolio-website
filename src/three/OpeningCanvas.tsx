import {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import gsap from 'gsap';
import {buildBrainAnatomy} from './brainGeometry';
import {useIsMobileViewport} from '../utils/webgl';

export type IntroSequenceStage =
  | 'init'
  | 'emergence'
  | 'scanning'
  | 'neural'
  | 'hero'
  | 'identity';

interface OpeningSceneProps {
  isSoftwareGl: boolean;
  onSequenceStage?: (stage: IntroSequenceStage) => void;
  onComplete: () => void;
}

const _pulsePos = new THREE.Vector3();
const _pulseDummy = new THREE.Object3D();
const _nodeDummy = new THREE.Object3D();
const _nodeColor = new THREE.Color();
const _baseNodeColor = new THREE.Color('#6F5BFF');
const _excitedNodeColor = new THREE.Color('#EAE4FF');
const _pulseColor = new THREE.Color();
const _pulseViolet = new THREE.Color('#8A63FF');
const _pulseLavender = new THREE.Color('#EFEAFF');
const _lookTarget = new THREE.Vector3(0.04, -0.34, 0.0);

function createSoftDataParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(232, 224, 255, 0.95)');
  grad.addColorStop(0.28, 'rgba(138, 99, 255, 0.45)');
  grad.addColorStop(0.65, 'rgba(42, 46, 122, 0.14)');
  grad.addColorStop(1, 'rgba(3, 5, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Medical-grade holographic brain shader with:
 * - Active volumetric scan beam slice highlight (uScanY, uScanActive)
 * - Progressive top-down scan reveal (uScanReveal)
 * - Localised cortical regional illumination waves (uWavePos0/1/2, uWaveStrength)
 * - Deep midnight-blue / navy sulci, rich indigo / violet gyri, lavender Fresnel edges
 */
function createBrainScanMaterial(
  mode: 'cortex' | 'inner' | 'cerebellum' | 'brainstem' | 'subcortical',
): THREE.ShaderMaterial {
  const modeInt =
    mode === 'cortex'
      ? 0
      : mode === 'inner'
        ? 1
        : mode === 'cerebellum'
          ? 2
          : mode === 'brainstem'
            ? 3
            : 4;

  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseReveal: {value: 0},
      uScanY: {value: 1.45},
      uScanActive: {value: 0},
      uScanReveal: {value: 0},
      uTime: {value: 0},
      uWaveStrength: {value: 0},
      uWavePos0: {value: new THREE.Vector3(-0.75, 0.35, 0.35)},
      uWavePos1: {value: new THREE.Vector3(0.05, 0.65, 0.38)},
      uWavePos2: {value: new THREE.Vector3(0.55, 0.15, 0.32)},
      uMode: {value: modeInt},
    },
    vertexShader: /* glsl */ `
      attribute float aSulcus;
      varying float vSulcus;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;

      void main() {
        vSulcus = aSulcus;
        vLocalPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBaseReveal;
      uniform float uScanY;
      uniform float uScanActive;
      uniform float uScanReveal;
      uniform float uTime;
      uniform float uWaveStrength;
      uniform vec3 uWavePos0;
      uniform vec3 uWavePos1;
      uniform vec3 uWavePos2;
      uniform int uMode;

      varying float vSulcus;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float ndotv = clamp(dot(n, v), 0.0, 1.0);

        float fresnel = pow(1.0 - ndotv, 2.2);
        float crispEdge = pow(1.0 - ndotv, 4.2);

        vec3 keyDir = normalize(vec3(-0.38, 0.78, 0.54));
        float keyDiffuse = clamp(dot(n, keyDir) * 0.55 + 0.45, 0.0, 1.0);

        // Strict SYNAPSE medical scan palette: midnight blue, dark navy, rich indigo, electric violet, lavender
        vec3 midnightNavy = vec3(0.024, 0.035, 0.125);
        vec3 deepIndigo = vec3(0.09, 0.105, 0.36);
        vec3 richViolet = vec3(0.32, 0.22, 0.72);
        vec3 electricViolet = vec3(0.56, 0.40, 1.0);
        vec3 softLavender = vec3(0.86, 0.82, 1.0);

        // Distance to volumetric scanning beam plane
        float scanDist = abs(vLocalPos.y - uScanY);
        float scanBeam = exp(-(scanDist * scanDist) / 0.011) * uScanActive;
        float scanHalo = exp(-(scanDist * scanDist) / 0.055) * uScanActive;

        // Progressive top-down reveal behind the downward sweep, blended with baseline emergence
        float sweptMask = smoothstep(uScanY - 0.16, uScanY + 0.12, vLocalPos.y);
        float revealFactor = mix(uBaseReveal * 0.42, 1.0, max(sweptMask * uScanReveal, 0.0));
        float totalReveal = clamp(max(uBaseReveal * 0.38, revealFactor) + scanBeam * 0.85, 0.0, 1.0);

        if (uMode == 1 || uMode == 4) {
          // Semi-transparent inner white-matter shell (1) or callosum/thalami core (4)
          float coreDepth = pow(ndotv, 1.35);
          vec3 coreBase = uMode == 4 ? mix(deepIndigo, electricViolet, 0.55) : mix(midnightNavy, richViolet, 0.5);
          vec3 col = coreBase * (0.45 + 0.55 * coreDepth);
          col += electricViolet * (scanBeam * 1.1 + scanHalo * 0.35);
          col += softLavender * (scanBeam * 0.55);
          float alpha = (uMode == 4 ? 0.36 : 0.24) * totalReveal + scanBeam * 0.28;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
          return;
        }

        // Localised cortical regional illumination from coordinated neural waves
        float d0 = length(vLocalPos - uWavePos0);
        float d1 = length(vLocalPos - uWavePos1);
        float d2 = length(vLocalPos - uWavePos2);
        float regionWave =
          exp(-(d0 * d0) / 0.32) +
          exp(-(d1 * d1) / 0.32) +
          exp(-(d2 * d2) / 0.32);
        regionWave = clamp(regionWave * 0.55, 0.0, 1.0) * uWaveStrength;

        // Cortical fold contrast
        float ridgeShade = smoothstep(0.14, 0.92, vSulcus);
        vec3 col = mix(midnightNavy, deepIndigo, ridgeShade * 0.82 + 0.18);
        col = mix(col, richViolet, ridgeShade * keyDiffuse * 0.85);

        // Subtle medical scan grid interaction on the brain surface
        float scanGridX = 1.0 - smoothstep(0.0, 0.04, abs(fract(vLocalPos.x * 7.5) - 0.5));
        float scanGridY = 1.0 - smoothstep(0.0, 0.04, abs(fract(vLocalPos.y * 7.5) - 0.5));
        float surfaceGrid = max(scanGridX, scanGridY) * (0.14 + scanHalo * 0.55);

        // Holographic Fresnel & edge definition
        col += electricViolet * (fresnel * (0.45 + 0.5 * ridgeShade));
        col += softLavender * (crispEdge * (0.28 + 0.42 * ridgeShade));
        col += electricViolet * (surfaceGrid * ridgeShade);

        // Active scanning beam cross-section glow
        col += electricViolet * (scanHalo * (0.35 + 0.65 * ridgeShade));
        col += softLavender * (scanBeam * (0.55 + 0.6 * ridgeShade));

        // Regional neural activity spread
        col += mix(electricViolet, softLavender, 0.35) * (regionWave * (0.28 + 0.52 * ridgeShade));

        if (uMode == 2) {
          // Cerebellum crisp parallel horizontal folia grooves
          float folia = pow(0.5 + 0.5 * sin(vLocalPos.y * 46.0 + vLocalPos.x * 3.5), 4.0);
          col += mix(richViolet, softLavender, 0.45) * (folia * (0.26 + 0.42 * fresnel + scanBeam * 0.4));
        } else if (uMode == 3) {
          // Brainstem subtle longitudinal tract fibers
          float ang = atan(vLocalPos.z, vLocalPos.x);
          float fibers = pow(0.5 + 0.5 * sin(ang * 14.0), 4.5);
          col += mix(richViolet, softLavender, 0.35) * (fibers * (0.2 + 0.32 * fresnel + scanBeam * 0.35));
        }

        float baseAlpha = mix(0.38, 0.86, clamp(fresnel * 0.82 + (1.0 - ridgeShade) * 0.35, 0.0, 1.0));
        float finalAlpha = clamp(baseAlpha * totalReveal + scanBeam * 0.25, 0.0, 0.94);
        gl_FragColor = vec4(col, finalAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

function createContourLineMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uReveal: {value: 0},
      uScanY: {value: 1.45},
      uScanActive: {value: 0},
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uReveal;
      uniform float uScanY;
      uniform float uScanActive;
      varying vec3 vLocalPos;

      void main() {
        float dist = abs(vLocalPos.y - uScanY);
        float beamHit = exp(-(dist * dist) / 0.016) * uScanActive;
        float haloHit = exp(-(dist * dist) / 0.08) * uScanActive;

        vec3 baseIndigo = vec3(0.34, 0.28, 0.82);
        vec3 scanLavender = vec3(0.90, 0.86, 1.0);

        vec3 col = mix(baseIndigo, scanLavender, clamp(beamHit * 1.15 + haloHit * 0.35, 0.0, 1.0));
        float alpha = uReveal * (0.16 + haloHit * 0.32 + beamHit * 0.72);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function createScanBeamPlaneMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: {value: 0},
      uTime: {value: 0},
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float r = length(centered);
        float radialFalloff = 1.0 - smoothstep(0.42, 0.98, r);

        // Subtle medical scan grid on the horizontal laser slice plane
        float gx = 1.0 - smoothstep(0.0, 0.045, abs(fract(vUv.x * 18.0) - 0.5));
        float gy = 1.0 - smoothstep(0.0, 0.045, abs(fract(vUv.y * 14.0) - 0.5));
        float grid = max(gx, gy) * 0.45;

        // Edge reticle outline of the scan plane
        float borderX = smoothstep(0.94, 0.99, abs(centered.x));
        float borderY = smoothstep(0.94, 0.99, abs(centered.y));
        float border = max(borderX, borderY) * 0.55;

        vec3 violet = vec3(0.48, 0.34, 1.0);
        vec3 lavender = vec3(0.86, 0.82, 1.0);
        float pulse = 0.85 + 0.15 * sin(uTime * 3.0);

        vec3 col = mix(violet, lavender, clamp(grid + border * 0.8, 0.0, 1.0));
        float alpha = (radialFalloff * (0.09 + grid * 0.22) + border * 0.28) * uOpacity * pulse;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

function ScanAtmosphere() {
  const {scene} = useThree();

  useEffect(() => {
    const prevFog = scene.fog;
    const prevBg = scene.background;
    scene.background = new THREE.Color('#030510');
    scene.fog = new THREE.FogExp2('#030510', 0.058);
    return () => {
      scene.fog = prevFog;
      scene.background = prevBg;
    };
  }, [scene]);

  return null;
}

function ControlledBloomComposer() {
  const {gl, scene, camera, size} = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);

  useEffect(() => {
    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.42, // controlled strength so details never wash out
      0.46, // smooth halo radius
      0.62, // high threshold: only scan beam, slice rings & neural pulses bloom
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    composerRef.current = composer;
    bloomRef.current = bloomPass;

    return () => {
      composerRef.current = null;
      bloomRef.current = null;
      bloomPass.dispose();
      outputPass.dispose();
      composer.dispose();
    };
  }, [gl, scene, camera]);

  useEffect(() => {
    if (!composerRef.current) return;
    composerRef.current.setSize(size.width, size.height);
    composerRef.current.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    bloomRef.current?.resolution.set(size.width, size.height);
  }, [size.width, size.height]);

  useFrame(() => {
    composerRef.current?.render();
  }, 1);

  return null;
}

function MedicalBrainScanRig({
  isSoftwareGl,
  isMobile,
  onSequenceStage,
  onComplete,
}: OpeningSceneProps & {isMobile: boolean}) {
  const {camera, pointer} = useThree();

  const brainGroupRef = useRef<THREE.Group>(null);
  const scanBeamMeshRef = useRef<THREE.Mesh>(null);
  const pulseInstancedRef = useRef<THREE.InstancedMesh>(null);
  const nodesInstancedRef = useRef<THREE.InstancedMesh>(null);

  const dataParticlesMatRef = useRef<THREE.PointsMaterial>(null);
  const frameMatRef = useRef<THREE.LineBasicMaterial>(null);
  const surfaceLineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const innerLineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const nodeMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const animStateRef = useRef({
    scanY: 1.45,
    scanActive: 0,
    continuousScan: 0,
    pulseStrength: 0,
    cameraBaseX: -0.92,
    cameraBaseY: 0.56,
    cameraBaseZ: isMobile ? 6.6 : 5.45,
  });

  const anatomy = useMemo(
    () => buildBrainAnatomy(isMobile, isSoftwareGl),
    [isMobile, isSoftwareGl],
  );

  const particleTex = useMemo(() => createSoftDataParticleTexture(), []);

  const materials = useMemo(
    () => ({
      cortex: createBrainScanMaterial('cortex'),
      inner: createBrainScanMaterial('inner'),
      cerebellum: createBrainScanMaterial('cerebellum'),
      brainstem: createBrainScanMaterial('brainstem'),
      subcortical: createBrainScanMaterial('subcortical'),
      axialContour: createContourLineMaterial(),
      coronalContour: createContourLineMaterial(),
      scanBeamPlane: createScanBeamPlaneMaterial(),
    }),
    [],
  );

  // Subtle scientific data voxels surrounding the stereotactic scan volume
  const particleCount = isSoftwareGl ? 56 : isMobile ? 90 : 145;
  const particleBasePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + ((i * 7.3) % 2.4);
      const theta = i * 2.39996323;
      const y = -1.25 + ((i * 0.47) % 2.55);
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(theta) * (r * 0.72);
    }
    return arr;
  }, [particleCount]);

  // Select active pulsing neural pathways across cortical surface & deep relays
  const activePathways = useMemo(() => {
    const primaries = anatomy.pathways.filter((p) => p.isPrimary);
    const secondaries = anatomy.pathways.filter((p, idx) => !p.isPrimary && idx % 3 === 0);
    return [...primaries, ...secondaries].slice(0, isSoftwareGl ? 32 : 52);
  }, [anatomy.pathways, isSoftwareGl]);

  const nodeEnergy = useMemo(
    () => new Float32Array(anatomy.nodePositions.length),
    [anatomy.nodePositions.length],
  );
  const prevProgress = useMemo(
    () => new Float32Array(activePathways.length).fill(-1),
    [activePathways.length],
  );

  // Initialize synaptic hubs
  useEffect(() => {
    const mesh = nodesInstancedRef.current;
    if (!mesh) return;
    anatomy.nodePositions.forEach((pos, i) => {
      _nodeDummy.position.copy(pos);
      _nodeDummy.scale.setScalar(anatomy.nodeScales[i]);
      _nodeDummy.updateMatrix();
      mesh.setMatrixAt(i, _nodeDummy.matrix);
      mesh.setColorAt(i, _baseNodeColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [anatomy]);

  // Initialize pulse beads
  useEffect(() => {
    const mesh = pulseInstancedRef.current;
    if (!mesh) return;
    for (let i = 0; i < activePathways.length; i++) {
      _pulseDummy.position.set(0, 0, 0);
      _pulseDummy.scale.setScalar(0.001);
      _pulseDummy.updateMatrix();
      mesh.setMatrixAt(i, _pulseDummy.matrix);
      mesh.setColorAt(i, _pulseViolet);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [activePathways.length]);

  // Dispose geometries, shaders, and textures cleanly
  useEffect(() => {
    return () => {
      particleTex.dispose();
      anatomy.leftCortexGeo.dispose();
      anatomy.rightCortexGeo.dispose();
      anatomy.leftInnerGeo.dispose();
      anatomy.rightInnerGeo.dispose();
      anatomy.corpusCallosumGeo.dispose();
      anatomy.thalamiGeo.dispose();
      anatomy.cerebellumLeftGeo.dispose();
      anatomy.cerebellumRightGeo.dispose();
      anatomy.brainstemGeo.dispose();
      anatomy.axialContourGeo.dispose();
      anatomy.coronalContourGeo.dispose();
      anatomy.scanFrameGeo.dispose();
      anatomy.surfaceLineGeo.dispose();
      anatomy.innerLineGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [anatomy, materials, particleTex]);

  const stageCbRef = useRef(onSequenceStage);
  const completeCbRef = useRef(onComplete);
  stageCbRef.current = onSequenceStage;
  completeCbRef.current = onComplete;

  // 6-Scene Choreographed Medical Brain Scan Timeline (~6.2s total, always skippable)
  useEffect(() => {
    const startZ = isMobile ? 6.6 : 5.45;
    const endZ = isMobile ? 5.28 : 4.12;
    animStateRef.current.cameraBaseX = -0.92;
    animStateRef.current.cameraBaseY = 0.56;
    animStateRef.current.cameraBaseZ = startZ;

    camera.position.set(-0.92, 0.56, startZ);
    camera.lookAt(_lookTarget);

    if (brainGroupRef.current) {
      brainGroupRef.current.rotation.set(0.06, -0.18, 0.01);
      brainGroupRef.current.scale.setScalar(0.95);
    }

    const brainShaders = [
      materials.cortex,
      materials.inner,
      materials.cerebellum,
      materials.brainstem,
      materials.subcortical,
    ];

    const tl = gsap.timeline({
      onComplete: () => {
        completeCbRef.current();
      },
    });

    // Scene 1 — Initialisation (0.0s -> 0.55s)
    stageCbRef.current?.('init');
    if (frameMatRef.current) {
      tl.to(frameMatRef.current, {opacity: 0.24, duration: 0.9, ease: 'power2.out'}, 0.1);
    }
    if (dataParticlesMatRef.current) {
      tl.to(dataParticlesMatRef.current, {opacity: 0.26, duration: 1.0, ease: 'power2.out'}, 0.15);
    }

    // Scene 2 — Brain emergence (0.55s -> 1.5s)
    tl.call(() => stageCbRef.current?.('emergence'), [], 0.55);
    if (brainGroupRef.current) {
      tl.to(
        brainGroupRef.current.scale,
        {x: 1, y: 1, z: 1, duration: 1.8, ease: 'power2.out'},
        0.55,
      );
    }
    brainShaders.forEach((mat) => {
      tl.to(mat.uniforms.uBaseReveal, {value: 1, duration: 1.35, ease: 'power2.out'}, 0.55);
    });
    tl.to(materials.axialContour.uniforms.uReveal, {value: 0.65, duration: 1.1, ease: 'power2.out'}, 0.7)
      .to(materials.coronalContour.uniforms.uReveal, {value: 0.42, duration: 1.1, ease: 'power2.out'}, 0.78);

    // Scene 3 — Active volumetric scanning sweep top -> base (1.15s -> 3.15s)
    tl.call(() => stageCbRef.current?.('scanning'), [], 1.15)
      .to(animStateRef.current, {scanActive: 1, duration: 0.35, ease: 'power2.out'}, 1.15)
      .to(materials.scanBeamPlane.uniforms.uOpacity, {value: 0.95, duration: 0.35, ease: 'power2.out'}, 1.15)
      .fromTo(
        animStateRef.current,
        {scanY: 1.35},
        {scanY: -1.18, duration: 1.95, ease: 'power1.inOut'},
        1.2,
      );
    brainShaders.forEach((mat) => {
      tl.to(mat.uniforms.uScanReveal, {value: 1, duration: 0.4, ease: 'power2.out'}, 1.2);
    });
    tl.to(materials.axialContour.uniforms.uReveal, {value: 1, duration: 1.2, ease: 'power2.out'}, 1.35)
      .to(materials.coronalContour.uniforms.uReveal, {value: 0.78, duration: 1.2, ease: 'power2.out'}, 1.45);

    // Scene 4 — Neural activity & coordinated violet illumination waves (2.45s -> 4.1s)
    tl.call(() => stageCbRef.current?.('neural'), [], 2.45);
    if (surfaceLineMatRef.current) {
      tl.to(surfaceLineMatRef.current, {opacity: 0.36, duration: 1.0, ease: 'power2.out'}, 2.45);
    }
    if (innerLineMatRef.current) {
      tl.to(innerLineMatRef.current, {opacity: 0.22, duration: 1.0, ease: 'power2.out'}, 2.5);
    }
    if (nodeMatRef.current) {
      tl.to(nodeMatRef.current, {opacity: 0.9, duration: 0.9, ease: 'power2.out'}, 2.5);
    }
    tl.to(animStateRef.current, {pulseStrength: 1, duration: 0.85, ease: 'power2.out'}, 2.6);
    brainShaders.forEach((mat) => {
      tl.to(mat.uniforms.uWaveStrength, {value: 1, duration: 1.0, ease: 'power2.out'}, 2.65);
    });

    // Scene 5 — Hero 3/4 camera settle & continuous subtle scan (3.4s -> 5.6s)
    tl.call(() => stageCbRef.current?.('hero'), [], 3.45)
      .to(
        animStateRef.current,
        {
          cameraBaseX: -0.62,
          cameraBaseY: 0.34,
          cameraBaseZ: endZ,
          duration: 2.35,
          ease: 'power2.inOut',
        },
        1.55,
      )
      .to(animStateRef.current, {continuousScan: 1, duration: 0.8, ease: 'power2.out'}, 3.25)
      .to(materials.scanBeamPlane.uniforms.uOpacity, {value: 0.55, duration: 0.9, ease: 'power2.out'}, 3.4);

    // Scene 6 — SYNAPSE introduction & seamless hold into portfolio (4.15s -> 6.2s)
    tl.call(() => stageCbRef.current?.('identity'), [], 4.15)
      .to({}, {duration: 2.05});

    return () => {
      tl.kill();
    };
  }, [camera, isMobile, materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const anim = animStateRef.current;

    // Gentle camera pointer parallax in 3/4 medical software framing
    const targetCamX = anim.cameraBaseX + pointer.x * 0.14;
    const targetCamY = anim.cameraBaseY + pointer.y * 0.09;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, anim.cameraBaseZ, 3.2, dt);
    camera.lookAt(_lookTarget);

    // Gentle continuous diagnostic scan sweep after initial pass
    const currentScanY =
      anim.continuousScan > 0.01
        ? THREE.MathUtils.lerp(anim.scanY, Math.sin(elapsed * 0.72) * 1.05, anim.continuousScan)
        : anim.scanY;

    if (scanBeamMeshRef.current) {
      scanBeamMeshRef.current.position.y = currentScanY;
    }

    // Coordinated wave centers moving gently through frontal, parietal & occipital regions
    const wx0 = -0.68 + Math.sin(elapsed * 0.65) * 0.25;
    const wy0 = 0.25 + Math.cos(elapsed * 0.55) * 0.22;
    const wx1 = 0.05 + Math.cos(elapsed * 0.58) * 0.3;
    const wy1 = 0.52 + Math.sin(elapsed * 0.7) * 0.18;
    const wx2 = 0.58 + Math.sin(elapsed * 0.62) * 0.24;
    const wy2 = 0.08 + Math.cos(elapsed * 0.68) * 0.26;

    const brainShaders = [
      materials.cortex,
      materials.inner,
      materials.cerebellum,
      materials.brainstem,
      materials.subcortical,
    ];
    for (let s = 0; s < brainShaders.length; s++) {
      const u = brainShaders[s].uniforms;
      u.uTime.value = elapsed;
      u.uScanY.value = currentScanY;
      u.uScanActive.value = anim.scanActive;
      u.uWavePos0.value.set(wx0, wy0, 0.34);
      u.uWavePos1.value.set(wx1, wy1, 0.38);
      u.uWavePos2.value.set(wx2, wy2, 0.28);
    }

    materials.axialContour.uniforms.uScanY.value = currentScanY;
    materials.axialContour.uniforms.uScanActive.value = anim.scanActive;
    materials.coronalContour.uniforms.uScanY.value = currentScanY;
    materials.coronalContour.uniforms.uScanActive.value = anim.scanActive;
    materials.scanBeamPlane.uniforms.uTime.value = elapsed;

    // Restrained, authoritative slow rotation preserving the 3/4 silhouette
    if (brainGroupRef.current) {
      brainGroupRef.current.rotation.y = -0.18 + Math.sin(elapsed * 0.22) * 0.16;
      brainGroupRef.current.rotation.x = 0.06 + Math.cos(elapsed * 0.18) * 0.025;
      brainGroupRef.current.position.y = 0.08 + Math.sin(elapsed * 0.42) * 0.02;
    }

    // Pulse propagation & synaptic excitation
    const decay = Math.exp(-dt * 2.8);
    for (let k = 0; k < nodeEnergy.length; k++) {
      nodeEnergy[k] *= decay;
    }

    const pulseMesh = pulseInstancedRef.current;
    if (pulseMesh) {
      for (let i = 0; i < activePathways.length; i++) {
        const p = activePathways[i];
        const rawPhase = elapsed * p.speed - p.waveGroup * 0.24 + p.phaseOffset;
        const cycle = ((rawPhase % 1) + 1) % 1;

        const activeT = Math.min(1, cycle / 0.78);
        const inFlight = cycle < 0.78 && anim.pulseStrength > 0.02;

        if (prevProgress[i] >= 0 && cycle < prevProgress[i] && anim.pulseStrength > 0.2) {
          nodeEnergy[p.endIdx] = Math.min(1, nodeEnergy[p.endIdx] + 0.9);
        }
        prevProgress[i] = cycle;

        if (!inFlight) {
          _pulseDummy.position.set(0, 0, 0);
          _pulseDummy.scale.setScalar(0.0001);
          _pulseDummy.updateMatrix();
          pulseMesh.setMatrixAt(i, _pulseDummy.matrix);
        } else {
          p.curve.getPointAt(activeT, _pulsePos);
          const arcScale = Math.sin(activeT * Math.PI);
          _pulseDummy.position.copy(_pulsePos);
          _pulseDummy.scale.setScalar((0.28 + arcScale * 0.7) * anim.pulseStrength);
          _pulseDummy.updateMatrix();
          pulseMesh.setMatrixAt(i, _pulseDummy.matrix);

          _pulseColor.copy(_pulseViolet).lerp(_pulseLavender, arcScale * 0.8);
          pulseMesh.setColorAt(i, _pulseColor);
        }
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
      if (pulseMesh.instanceColor) pulseMesh.instanceColor.needsUpdate = true;
    }

    const nodesMesh = nodesInstancedRef.current;
    if (nodesMesh) {
      for (let i = 0; i < anatomy.nodePositions.length; i++) {
        const e = nodeEnergy[i];
        _nodeDummy.position.copy(anatomy.nodePositions[i]);
        _nodeDummy.scale.setScalar(anatomy.nodeScales[i] * (1 + e * 0.48));
        _nodeDummy.updateMatrix();
        nodesMesh.setMatrixAt(i, _nodeDummy.matrix);

        _nodeColor.copy(_baseNodeColor).lerp(_excitedNodeColor, e * 0.9);
        nodesMesh.setColorAt(i, _nodeColor);
      }
      nodesMesh.instanceMatrix.needsUpdate = true;
      if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <ScanAtmosphere />

      {/* Controlled scan data particles drifting gently around the stereotactic frame */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particleBasePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={dataParticlesMatRef}
          size={0.075}
          map={particleTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#A693FF"
        />
      </points>

      {/* Main 3D Medical Brain Scan Assembly */}
      <group ref={brainGroupRef} position={[0, 0.08, 0]}>
        {/* Stereotactic Coordinate & Calibration Grid */}
        <lineSegments geometry={anatomy.scanFrameGeo} renderOrder={0}>
          <lineBasicMaterial
            ref={frameMatRef}
            color="#35398A"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </lineSegments>

        {/* Subcortical White Matter, Corpus Callosum & Thalami */}
        <mesh geometry={anatomy.leftInnerGeo} material={materials.inner} renderOrder={1} />
        <mesh geometry={anatomy.rightInnerGeo} material={materials.inner} renderOrder={1} />
        <mesh geometry={anatomy.corpusCallosumGeo} material={materials.subcortical} renderOrder={1} />
        <mesh geometry={anatomy.thalamiGeo} material={materials.subcortical} renderOrder={1} />

        {/* Internal Neural Connections */}
        <lineSegments geometry={anatomy.innerLineGeo} renderOrder={2}>
          <lineBasicMaterial
            ref={innerLineMatRef}
            color="#725BFF"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        {/* Semi-Transparent Outer Cortical Hemispheres, Striated Cerebellum & Brainstem */}
        <mesh geometry={anatomy.rightCortexGeo} material={materials.cortex} renderOrder={3} />
        <mesh geometry={anatomy.cerebellumRightGeo} material={materials.cerebellum} renderOrder={3} />
        <mesh geometry={anatomy.brainstemGeo} material={materials.brainstem} renderOrder={3} />
        <mesh geometry={anatomy.cerebellumLeftGeo} material={materials.cerebellum} renderOrder={4} />
        <mesh geometry={anatomy.leftCortexGeo} material={materials.cortex} renderOrder={4} />

        {/* Mathematical Axial & Coronal Slice Contours (React to Scan Beam) */}
        <lineSegments
          geometry={anatomy.axialContourGeo}
          material={materials.axialContour}
          renderOrder={5}
        />
        <lineSegments
          geometry={anatomy.coronalContourGeo}
          material={materials.coronalContour}
          renderOrder={5}
        />

        {/* Cortical Surface Neural Pathways */}
        <lineSegments geometry={anatomy.surfaceLineGeo} renderOrder={5}>
          <lineBasicMaterial
            ref={surfaceLineMatRef}
            color="#A98CFF"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        {/* Synaptic Hubs */}
        <instancedMesh
          ref={nodesInstancedRef}
          args={[undefined, undefined, anatomy.nodePositions.length]}
          renderOrder={6}
        >
          <icosahedronGeometry args={[0.022, 1]} />
          <meshBasicMaterial
            ref={nodeMatRef}
            color="#FFFFFF"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Electrical Pulses Travelling Along Pathways */}
        <instancedMesh
          ref={pulseInstancedRef}
          args={[undefined, undefined, activePathways.length]}
          renderOrder={6}
        >
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial
            color="#FFFFFF"
            transparent
            opacity={0.95}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </instancedMesh>

        {/* Active 3D Volumetric Scanning Beam Slice Plane */}
        <mesh
          ref={scanBeamMeshRef}
          position={[0.05, 1.35, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.scanBeamPlane}
          renderOrder={7}
        >
          <planeGeometry args={[3.5, 2.35]} />
        </mesh>
      </group>

      {!isSoftwareGl && <ControlledBloomComposer />}
    </>
  );
}

export function OpeningCanvas({
  isSoftwareGl,
  onSequenceStage,
  onComplete,
}: OpeningSceneProps) {
  const isMobile = useIsMobileViewport();

  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 1.75]}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      camera={{
        fov: isMobile ? 45 : 40,
        near: 0.1,
        far: 60,
        position: [-0.92, 0.56, isMobile ? 6.6 : 5.45],
      }}
      className="h-full w-full"
    >
      <MedicalBrainScanRig
        isSoftwareGl={isSoftwareGl}
        isMobile={isMobile}
        onSequenceStage={onSequenceStage}
        onComplete={onComplete}
      />
    </Canvas>
  );
}
