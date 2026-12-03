import * as THREE from 'three';

export interface BrainPathway {
  curve: THREE.CatmullRomCurve3;
  startIdx: number;
  endIdx: number;
  waveGroup: number;
  phaseOffset: number;
  speed: number;
  isPrimary: boolean;
}

export interface BrainAnatomyData {
  leftCortexGeo: THREE.BufferGeometry;
  rightCortexGeo: THREE.BufferGeometry;
  leftInnerGeo: THREE.BufferGeometry;
  rightInnerGeo: THREE.BufferGeometry;
  corpusCallosumGeo: THREE.BufferGeometry;
  thalamiGeo: THREE.BufferGeometry;
  cerebellumLeftGeo: THREE.BufferGeometry;
  cerebellumRightGeo: THREE.BufferGeometry;
  brainstemGeo: THREE.BufferGeometry;
  axialContourGeo: THREE.BufferGeometry;
  coronalContourGeo: THREE.BufferGeometry;
  scanFrameGeo: THREE.BufferGeometry;
  nodePositions: THREE.Vector3[];
  nodeScales: number[];
  pathways: BrainPathway[];
  surfaceLineGeo: THREE.BufferGeometry;
  innerLineGeo: THREE.BufferGeometry;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, center: number, width: number): number {
  const d = (x - center) / width;
  return Math.exp(-d * d);
}

/**
 * Evaluates a point on an anatomically structured human cerebral hemisphere.
 * Axes:
 * -X = Anterior (Frontal pole on screen-left)
 * +X = Posterior (Occipital pole & Cerebellum on screen-right)
 * +Y = Superior (Parietal crown)
 * -Y = Inferior (Temporal base & Brainstem)
 * +Z = Left hemisphere lateral face (facing 3/4 camera)
 * -Z = Right hemisphere lateral face
 */
export function evaluateCorticalPoint(
  nx: number,
  ny: number,
  nz: number,
  side: -1 | 1,
  inset = 1.0,
  foldScale = 1.0,
  target = new THREE.Vector3(),
): {point: THREE.Vector3; sulcusMask: number} {
  const lateralSign = nz * side;

  let x = nx * 1.4;
  let y = ny * 0.96;
  let z = nz * 0.72;

  // Flatten medial wall cleanly to form the interhemispheric longitudinal fissure
  if (lateralSign < 0) {
    const medialFactor = Math.min(1, -lateralSign);
    z *= 1 - 0.87 * medialFactor;
    const callosumRecess = gaussian(nx, -0.04, 0.44) * smoothstep(0.24, -0.36, ny);
    z -= side * 0.045 * callosumRecess * medialFactor;
  }

  // Frontal lobe (-X): rounded anterior curve & gentle orbital flattening underneath
  const frontalMask = smoothstep(-0.22, -0.98, nx);
  z *= 1 - 0.18 * frontalMask;
  if (ny < -0.1 && nx < -0.1) {
    const orbitalFlat = smoothstep(-0.1, -0.75, ny) * smoothstep(-0.1, -0.7, nx);
    y += 0.16 * orbitalFlat;
  }

  // Occipital lobe (+X): posterior overhang lifted above cerebellar fossa
  const occipitalMask = smoothstep(0.32, 0.98, nx);
  z *= 1 - 0.22 * occipitalMask;
  if (ny < 0.12 && nx > 0.18) {
    const cerebellarNotch = smoothstep(0.18, 0.78, nx) * smoothstep(0.12, -0.82, ny);
    y += 0.35 * cerebellarNotch;
    x -= 0.05 * cerebellarNotch;
  }

  // Temporal lobe lateral-inferior forward bulge
  const lateralMask = smoothstep(0.18, 0.76, lateralSign);
  const temporalMask =
    lateralMask *
    gaussian(nx, -0.16, 0.35) *
    smoothstep(0.12, -0.46, ny) *
    smoothstep(-0.95, -0.42, ny);
  x -= 0.16 * temporalMask;
  y -= 0.22 * temporalMask;
  z += side * 0.145 * temporalMask;

  // Parietal crown fullness
  const parietalArch = smoothstep(0.15, 0.86, ny) * gaussian(nx, 0.12, 0.56);
  y += 0.075 * parietalArch;

  // Primary anatomical fissures: Sylvian (lateral), Central sulcus, Superior temporal sulcus
  const sylvianLine = ny + 0.04 + 0.26 * nx;
  const sylvianGroove =
    lateralMask *
    gaussian(sylvianLine, 0, 0.08) *
    smoothstep(-0.76, -0.35, nx) *
    smoothstep(0.45, 0.05, nx);

  const centralLine = nx + 0.08 - 0.15 * ny;
  const centralGroove =
    smoothstep(0.08, 0.65, ny) *
    gaussian(centralLine, 0, 0.068) *
    smoothstep(0.08, 0.45, Math.abs(nz));

  const tempSulcusLine = ny + 0.24 + 0.22 * nx;
  const tempGroove =
    lateralMask *
    gaussian(tempSulcusLine, 0, 0.055) *
    smoothstep(-0.62, -0.25, nx) *
    smoothstep(0.32, -0.05, nx);

  // Multi-octave domain-warped 3D cortical folding: crisp narrow sulci (0) + plump gyri crowns (1)
  const wx = nx * 1.2 + 0.33 * Math.sin(ny * 4.5 - nz * 3.3);
  const wy = ny * 1.2 + 0.33 * Math.cos(nx * 4.2 + nz * 3.6);
  const wz = nz * 1.18 + 0.29 * Math.sin(nx * 4.7 + ny * 3.9);

  const w1 = Math.sin(wx * 7.2 + Math.cos(wy * 6.2) * 1.6);
  const w2 = Math.cos(wy * 6.8 + Math.sin(wz * 6.4) * 1.5);
  const w3 = Math.sin(wz * 8.8 - wx * 5.3 + Math.cos(wy * 5.5));
  const field = 0.52 * w1 * w2 + 0.32 * w3 + 0.16 * Math.sin((wx - wy + wz) * 11.2);

  const rawCrease = Math.min(1, Math.abs(field) * 1.42);
  const gyriDome = Math.pow(rawCrease, 0.5);

  const fissureCut = Math.max(sylvianGroove * 1.18, centralGroove * 0.78, tempGroove * 0.65);
  const sulcusMask = Math.max(0, Math.min(1, gyriDome * (1 - fissureCut * 0.88)));

  const foldEnv =
    (0.32 + 0.68 * smoothstep(-0.18, 0.35, lateralSign)) *
    smoothstep(-0.92, -0.4, ny) *
    foldScale;

  const radialDisp =
    (sulcusMask - 0.48) * 0.075 * foldEnv -
    sylvianGroove * 0.088 * foldScale -
    centralGroove * 0.038 * foldScale -
    tempGroove * 0.028 * foldScale;

  const len = Math.hypot(x, y, z) || 1;
  const rx = x / len;
  const ry = y / len;
  const rz = z / len;

  const finalX = (x + rx * radialDisp) * inset;
  const finalY = (y + ry * radialDisp) * inset + 0.16;
  const finalZ = (z + rz * radialDisp) * inset + side * 0.05;

  target.set(finalX, finalY, finalZ);
  return {point: target, sulcusMask};
}

function buildHemisphereGeometry(
  side: -1 | 1,
  widthSegs: number,
  heightSegs: number,
  inset: number,
  foldScale: number,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, widthSegs, heightSegs);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const sulcusAttr = new Float32Array(posAttr.count);
  const tmp = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;

    const {point, sulcusMask} = evaluateCorticalPoint(
      vx / len,
      vy / len,
      vz / len,
      side,
      inset,
      foldScale,
      tmp,
    );
    posAttr.setXYZ(i, point.x, point.y, point.z);
    sulcusAttr[i] = sulcusMask;
  }

  geo.setAttribute('aSulcus', new THREE.BufferAttribute(sulcusAttr, 1));
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function buildCorpusCallosumGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.5, 0.06, 0),
    new THREE.Vector3(-0.22, 0.34, 0),
    new THREE.Vector3(0.14, 0.36, 0),
    new THREE.Vector3(0.46, 0.18, 0),
    new THREE.Vector3(0.38, 0.04, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 26, 0.115, 12, false);
  geo.scale(1, 0.72, 1.55);
  const count = geo.attributes.position.count;
  const sulcus = new Float32Array(count).fill(0.82);
  geo.setAttribute('aSulcus', new THREE.BufferAttribute(sulcus, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function buildThalamiGeometry(): THREE.BufferGeometry {
  // Paired deep thalamic ovoid structures flanking the third ventricle
  const left = new THREE.SphereGeometry(1, 18, 14);
  left.scale(0.28, 0.18, 0.16);
  left.translate(0.04, 0.06, 0.16);

  const right = new THREE.SphereGeometry(1, 18, 14);
  right.scale(0.28, 0.18, 0.16);
  right.translate(0.04, 0.06, -0.16);

  const posL = left.attributes.position.array as Float32Array;
  const posR = right.attributes.position.array as Float32Array;
  const normL = left.attributes.normal.array as Float32Array;
  const normR = right.attributes.normal.array as Float32Array;
  const idxL = left.index!.array;
  const idxR = right.index!.array;

  const vCountL = left.attributes.position.count;
  const mergedPos = new Float32Array(posL.length + posR.length);
  mergedPos.set(posL, 0);
  mergedPos.set(posR, posL.length);

  const mergedNorm = new Float32Array(normL.length + normR.length);
  mergedNorm.set(normL, 0);
  mergedNorm.set(normR, normL.length);

  const mergedIdx = new Uint32Array(idxL.length + idxR.length);
  mergedIdx.set(idxL, 0);
  for (let i = 0; i < idxR.length; i++) {
    mergedIdx[idxL.length + i] = idxR[i] + vCountL;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
  geo.setAttribute('aSulcus', new THREE.BufferAttribute(new Float32Array(mergedPos.length / 3).fill(0.9), 1));
  geo.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
  geo.computeBoundingSphere();

  left.dispose();
  right.dispose();
  return geo;
}

function buildCerebellumLobe(
  side: -1 | 1,
  widthSegs: number,
  heightSegs: number,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, widthSegs, heightSegs);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const sulcusAttr = new Float32Array(posAttr.count);

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;

    const folia = 0.5 + 0.5 * Math.sin(ny * 44 + nx * 3.5);
    const disp = (folia - 0.5) * 0.022;

    const x = nx * (0.45 + disp) + 0.63;
    const y = ny * (0.29 + disp) - 0.44;
    const z = nz * (0.34 + disp) + side * 0.22;

    posAttr.setXYZ(i, x, y, z);
    sulcusAttr[i] = 0.25 + folia * 0.75;
  }

  geo.setAttribute('aSulcus', new THREE.BufferAttribute(sulcusAttr, 1));
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function buildBrainstemGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.78),
    new THREE.Vector2(0.11, -0.76),
    new THREE.Vector2(0.135, -0.58),
    new THREE.Vector2(0.175, -0.4),
    new THREE.Vector2(0.225, -0.22),
    new THREE.Vector2(0.205, -0.04),
    new THREE.Vector2(0.215, 0.14),
    new THREE.Vector2(0.13, 0.24),
  ];
  const geo = new THREE.LatheGeometry(profile, 24);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const sulcusAttr = new Float32Array(posAttr.count);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);

    const ponsMask = gaussian(y, -0.22, 0.18) * smoothstep(0.02, -0.22, x);
    const tiltedX = x * 0.9 - y * 0.28 + ponsMask * -0.06 + 0.04;
    const tiltedY = y - 0.42;
    const tiltedZ = z * 0.88;

    posAttr.setXYZ(i, tiltedX, tiltedY, tiltedZ);
    sulcusAttr[i] = 0.55 + 0.35 * Math.sin(Math.atan2(z, x) * 10);
  }

  geo.setAttribute('aSulcus', new THREE.BufferAttribute(sulcusAttr, 1));
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Extracts crisp mathematical iso-contour line segments along axial (Y) or coronal (X) planes
 * directly from sculpted anatomical BufferGeometries.
 */
function extractSliceContours(
  geometries: THREE.BufferGeometry[],
  axis: 'x' | 'y',
  planes: number[],
): THREE.BufferGeometry {
  const out: number[] = [];
  const axisIdx = axis === 'x' ? 0 : 1;

  const pushInterp = (
    arr: ArrayLike<number>,
    iA: number,
    iB: number,
    t: number,
  ) => {
    const ax = arr[iA * 3];
    const ay = arr[iA * 3 + 1];
    const az = arr[iA * 3 + 2];
    const bx = arr[iB * 3];
    const by = arr[iB * 3 + 1];
    const bz = arr[iB * 3 + 2];
    out.push(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t);
  };

  for (const geo of geometries) {
    const pos = geo.attributes.position;
    const idx = geo.index;
    if (!pos || !idx) continue;

    const posArr = pos.array;
    const idxArr = idx.array;

    for (let t = 0; t < idxArr.length; t += 3) {
      const i0 = idxArr[t];
      const i1 = idxArr[t + 1];
      const i2 = idxArr[t + 2];

      const c0 = posArr[i0 * 3 + axisIdx];
      const c1 = posArr[i1 * 3 + axisIdx];
      const c2 = posArr[i2 * 3 + axisIdx];

      const minC = Math.min(c0, c1, c2);
      const maxC = Math.max(c0, c1, c2);

      for (let p = 0; p < planes.length; p++) {
        const plane = planes[p];
        if (plane <= minC || plane >= maxC) continue;

        const d0 = c0 - plane;
        const d1 = c1 - plane;
        const d2 = c2 - plane;

        let hits = 0;
        if ((d0 > 0 && d1 < 0) || (d0 < 0 && d1 > 0)) {
          pushInterp(posArr, i0, i1, d0 / (d0 - d1));
          hits++;
        }
        if ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) {
          pushInterp(posArr, i1, i2, d1 / (d1 - d2));
          hits++;
        }
        if (hits < 2 && ((d2 > 0 && d0 < 0) || (d2 < 0 && d0 > 0))) {
          pushInterp(posArr, i2, i0, d2 / (d2 - d0));
          hits++;
        }
        // Discard unmatched degenerate vertex touches
        if (hits === 1) {
          out.length -= 3;
        }
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  lineGeo.computeBoundingSphere();
  return lineGeo;
}

/**
 * Builds subtle medical stereotactic reference brackets and volumetric scan grid lines
 * around the brain imaging volume (strictly rectilinear/calibration ticks, no rings/planets).
 */
function buildStereotacticScanFrame(): THREE.BufferGeometry {
  const pts: number[] = [];

  // Subtle floor axial reference grid beneath the brainstem
  const yBase = -1.26;
  const gridSpan = 1.9;
  const steps = 6;
  for (let i = -steps; i <= steps; i++) {
    const coord = (i / steps) * gridSpan;
    pts.push(-gridSpan, yBase, coord, gridSpan, yBase, coord);
    pts.push(coord, yBase, -gridSpan, coord, yBase, gridSpan);
  }

  // Subtle vertical stereotactic corner ticks framing the imaging volume
  const corners = [
    [-1.75, -1.2, -1.15],
    [1.75, -1.2, -1.15],
    [-1.75, -1.2, 1.15],
    [1.75, -1.2, 1.15],
  ];
  for (const [cx, cy, cz] of corners) {
    pts.push(cx, cy, cz, cx, cy + 0.32, cz);
    pts.push(cx, 1.25, cz, cx, 0.93, cz);
    const sx = -Math.sign(cx) * 0.24;
    const sz = -Math.sign(cz) * 0.24;
    pts.push(cx, cy, cz, cx + sx, cy, cz);
    pts.push(cx, cy, cz, cx, cy, cz + sz);
    pts.push(cx, 1.25, cz, cx + sx, 1.25, cz);
    pts.push(cx, 1.25, cz, cx, 1.25, cz + sz);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.computeBoundingSphere();
  return geo;
}

export function buildBrainAnatomy(isMobile: boolean, isSoftwareGl: boolean): BrainAnatomyData {
  const wSegs = isSoftwareGl ? 44 : isMobile ? 52 : 76;
  const hSegs = isSoftwareGl ? 34 : isMobile ? 40 : 56;

  const leftCortexGeo = buildHemisphereGeometry(1, wSegs, hSegs, 1.0, 1.0);
  const rightCortexGeo = buildHemisphereGeometry(-1, wSegs, hSegs, 1.0, 1.0);

  // Inner white-matter hemispheres visible through the semi-transparent scan shell
  const innerW = isSoftwareGl ? 24 : 32;
  const innerH = isSoftwareGl ? 18 : 24;
  const leftInnerGeo = buildHemisphereGeometry(1, innerW, innerH, 0.78, 0.35);
  const rightInnerGeo = buildHemisphereGeometry(-1, innerW, innerH, 0.78, 0.35);

  const corpusCallosumGeo = buildCorpusCallosumGeometry();
  const thalamiGeo = buildThalamiGeometry();

  const cerebellumLeftGeo = buildCerebellumLobe(1, isSoftwareGl ? 22 : 30, isSoftwareGl ? 18 : 24);
  const cerebellumRightGeo = buildCerebellumLobe(-1, isSoftwareGl ? 22 : 30, isSoftwareGl ? 18 : 24);
  const brainstemGeo = buildBrainstemGeometry();

  // Extract genuine MRI/CAD-style topographic slice contours from the sculpted brain geometry
  const axialStep = isSoftwareGl ? 0.14 : 0.095;
  const axialPlanes: number[] = [];
  for (let y = -1.12; y <= 1.12; y += axialStep) axialPlanes.push(y);

  const coronalStep = isSoftwareGl ? 0.22 : 0.155;
  const coronalPlanes: number[] = [];
  for (let x = -1.32; x <= 1.32; x += coronalStep) coronalPlanes.push(x);

  const contourSources = [
    leftCortexGeo,
    rightCortexGeo,
    cerebellumLeftGeo,
    cerebellumRightGeo,
    brainstemGeo,
  ];
  const axialContourGeo = extractSliceContours(contourSources, 'y', axialPlanes);
  const coronalContourGeo = extractSliceContours(
    [leftCortexGeo, rightCortexGeo],
    'x',
    coronalPlanes,
  );
  const scanFrameGeo = buildStereotacticScanFrame();

  // Anatomical synaptic relay nodes & surface cortical constellation
  const nodeCount = isSoftwareGl ? 80 : isMobile ? 100 : 136;
  const nodePositions: THREE.Vector3[] = [];
  const nodeScales: number[] = [];

  nodePositions.push(
    new THREE.Vector3(0.18, -0.82, 0.02),
    new THREE.Vector3(0.06, -0.45, 0.02),
    new THREE.Vector3(-0.08, 0.14, 0.1),
    new THREE.Vector3(0.22, 0.16, -0.08),
    new THREE.Vector3(0.66, -0.44, 0.28),
    new THREE.Vector3(0.66, -0.44, -0.28),
  );
  nodeScales.push(0.95, 1.05, 1.15, 1.1, 0.9, 0.85);

  const tmp = new THREE.Vector3();
  const corticalCount = nodeCount - 6;

  for (let i = 0; i < corticalCount; i++) {
    const side: -1 | 1 = i % 5 < 3 ? 1 : -1;
    const t = (i + 0.5) / corticalCount;
    const ny = 1 - 1.72 * t;
    const rPlane = Math.sqrt(Math.max(0.03, 1 - ny * ny));
    const phi = i * 2.39996323;

    const nx = Math.cos(phi) * rPlane;
    const nz = side * (0.16 + 0.84 * Math.abs(Math.sin(phi))) * rPlane;
    const norm = Math.hypot(nx, ny, nz) || 1;

    const inset = i % 4 === 0 ? 0.82 : 0.992;
    evaluateCorticalPoint(nx / norm, ny / norm, nz / norm, side, inset, 0.88, tmp);
    nodePositions.push(tmp.clone());
    nodeScales.push(0.72 + (i % 5) * 0.16);
  }

  const pathways: BrainPathway[] = [];
  const addedPairs = new Set<string>();
  const surfaceLinePts: number[] = [];
  const innerLinePts: number[] = [];

  const addPathway = (
    startIdx: number,
    endIdx: number,
    waveGroup: number,
    speed: number,
    phaseOffset: number,
    isPrimary: boolean,
    isSurface: boolean,
  ) => {
    const key = `${Math.min(startIdx, endIdx)}-${Math.max(startIdx, endIdx)}`;
    if (addedPairs.has(key)) return;
    addedPairs.add(key);

    const a = nodePositions[startIdx];
    const b = nodePositions[endIdx];
    const mid = a.clone().add(b).multiplyScalar(0.5);

    if (isSurface && startIdx >= 6 && endIdx >= 6 && Math.sign(a.z) === Math.sign(b.z)) {
      const sideSign: -1 | 1 = a.z >= 0 ? 1 : -1;
      const midRelY = mid.y - 0.16;
      const len = Math.hypot(mid.x, midRelY, mid.z) || 1;
      evaluateCorticalPoint(mid.x / len, midRelY / len, mid.z / len, sideSign, 0.996, 0.82, mid);
    } else if (Math.sign(a.z) !== Math.sign(b.z) && startIdx >= 6 && endIdx >= 6) {
      mid.set(mid.x * 0.72, Math.max(0.2, mid.y * 0.75 + 0.15), 0);
    }

    const curve = new THREE.CatmullRomCurve3([a.clone(), mid, b.clone()]);
    pathways.push({curve, startIdx, endIdx, waveGroup, phaseOffset, speed, isPrimary});

    const sampled = curve.getPoints(10);
    const targetArr = isSurface ? surfaceLinePts : innerLinePts;
    for (let s = 0; s < sampled.length - 1; s++) {
      targetArr.push(
        sampled[s].x,
        sampled[s].y,
        sampled[s].z,
        sampled[s + 1].x,
        sampled[s + 1].y,
        sampled[s + 1].z,
      );
    }
  };

  addPathway(0, 1, 0, 0.34, 0.0, true, false);
  addPathway(1, 2, 0, 0.36, 0.14, true, false);
  addPathway(1, 3, 0, 0.36, 0.22, true, false);
  addPathway(1, 4, 0, 0.32, 0.18, true, true);
  addPathway(1, 5, 0, 0.32, 0.24, false, true);

  for (let i = 6; i < nodePositions.length; i++) {
    const p = nodePositions[i];
    const waveGroup = p.x < -0.35 ? 1 : p.x > 0.35 ? 3 : 2;

    if (i % 4 === 0) {
      const coreIdx = p.x < 0 ? 2 : 3;
      addPathway(coreIdx, i, waveGroup, 0.3 + (i % 4) * 0.03, (i * 0.11) % 1, i % 8 === 0, false);
    }

    const neighbors: {idx: number; dist: number}[] = [];
    for (let j = 6; j < nodePositions.length; j++) {
      if (i === j) continue;
      if (Math.sign(nodePositions[j].z) !== Math.sign(p.z)) continue;
      const d = p.distanceTo(nodePositions[j]);
      if (d < 0.65) neighbors.push({idx: j, dist: d});
    }
    neighbors.sort((a, b) => a.dist - b.dist);

    for (let n = 0; n < Math.min(3, neighbors.length); n++) {
      const isPrimary = n === 0 && i % 3 === 0;
      addPathway(
        i,
        neighbors[n].idx,
        waveGroup,
        0.34 + ((i + n) % 5) * 0.04,
        (i * 0.13 + n * 0.27) % 1,
        isPrimary,
        true,
      );
    }
  }

  for (let i = 6; i < nodePositions.length; i += 7) {
    const p = nodePositions[i];
    if (p.x > 0.35 && p.y < 0.05) {
      addPathway(p.z >= 0 ? 4 : 5, i, 4, 0.32, (i * 0.17) % 1, true, true);
    }
  }

  for (let i = 6; i < nodePositions.length; i += 8) {
    const p = nodePositions[i];
    if (p.y > 0.45 && p.z > 0) {
      let bestMirror = -1;
      let bestDist = Infinity;
      for (let j = 6; j < nodePositions.length; j++) {
        if (nodePositions[j].z >= 0) continue;
        const d =
          Math.pow(nodePositions[j].x - p.x, 2) +
          Math.pow(nodePositions[j].y - p.y, 2) +
          Math.pow(nodePositions[j].z + p.z, 2);
        if (d < bestDist) {
          bestDist = d;
          bestMirror = j;
        }
      }
      if (bestMirror !== -1) {
        addPathway(i, bestMirror, 4, 0.28, (i * 0.19) % 1, true, true);
      }
    }
  }

  const surfaceLineGeo = new THREE.BufferGeometry();
  surfaceLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(surfaceLinePts, 3));
  surfaceLineGeo.computeBoundingSphere();

  const innerLineGeo = new THREE.BufferGeometry();
  innerLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(innerLinePts, 3));
  innerLineGeo.computeBoundingSphere();

  return {
    leftCortexGeo,
    rightCortexGeo,
    leftInnerGeo,
    rightInnerGeo,
    corpusCallosumGeo,
    thalamiGeo,
    cerebellumLeftGeo,
    cerebellumRightGeo,
    brainstemGeo,
    axialContourGeo,
    coronalContourGeo,
    scanFrameGeo,
    nodePositions,
    nodeScales,
    pathways,
    surfaceLineGeo,
    innerLineGeo,
  };
}
