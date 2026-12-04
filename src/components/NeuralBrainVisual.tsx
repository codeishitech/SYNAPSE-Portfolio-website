import {useEffect, useMemo, useRef} from 'react';

interface NeuralBrainVisualProps {
  reducedMotion: boolean;
}

interface Point2D {
  x: number;
  y: number;
}

interface NeuralNode {
  id: string;
  x: number;
  y: number;
  r: number;
  layer: 'deep' | 'cortex' | 'hub';
}

interface NeuralTract {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  startIdx: number;
  endIdx: number;
  layer: 'deep' | 'association' | 'fine';
  revealDelay: number;
  d: string;
  samples: Point2D[];
}

interface SignalRunner {
  tractIdx: number;
  progress: number;
  speed: number;
  pauseTimer: number;
  isAmber: boolean;
  reverse: boolean;
}

// Anatomical Human Brain Geometry (Lateral / 3-Quarter Scientific Projection in 800x540 space)
const CORTEX_OUTLINE_PATH =
  'M 264 312 C 208 316, 152 288, 146 226 C 140 156, 198 92, 286 72 C 374 52, 488 58, 566 102 C 634 140, 658 206, 642 268 C 626 308, 578 324, 518 318 C 476 314, 444 334, 396 346 C 332 362, 256 352, 246 318 C 242 308, 254 310, 264 312 Z';

const INNER_WHITE_MATTER_PATH =
  'M 278 294 C 232 294, 190 266, 186 218 C 182 164, 228 114, 304 98 C 382 82, 474 88, 536 126 C 588 158, 604 210, 588 256 C 574 288, 534 298, 484 294 C 450 292, 422 308, 382 318 C 332 330, 274 322, 278 294 Z';

const CORPUS_CALLOSUM_PATH =
  'M 284 248 C 292 178, 365 152, 445 162 C 494 168, 514 198, 492 228 C 468 202, 412 190, 354 198 C 318 204, 302 228, 298 250 Z';

const CEREBELLUM_OUTLINE_PATH =
  'M 454 332 C 478 316, 548 312, 588 334 C 614 348, 614 388, 584 408 C 550 428, 488 424, 462 396 C 446 378, 444 346, 454 332 Z';

const CEREBELLUM_FOLIA_PATHS = [
  'M 466 338 C 504 328, 550 328, 586 344',
  'M 458 352 C 502 342, 556 342, 598 358',
  'M 454 366 C 504 356, 560 358, 602 372',
  'M 458 380 C 506 372, 558 374, 596 386',
  'M 466 394 C 508 388, 554 390, 584 400',
  'M 480 406 C 516 404, 546 404, 568 410',
];

const BRAINSTEM_OUTLINE_PATH =
  'M 384 328 C 378 352, 378 378, 392 400 C 406 422, 418 456, 424 484 C 430 494, 448 492, 452 480 C 454 446, 454 406, 460 374 C 464 352, 460 336, 450 328 Z';

const BRAINSTEM_FIBER_PATHS = [
  'M 398 334 C 396 368, 412 414, 430 482',
  'M 416 332 C 414 374, 426 422, 438 484',
  'M 434 332 C 434 372, 440 420, 446 480',
];

const CORTICAL_SULCI_PATHS: {d: string; primary?: boolean; delay: number}[] = [
  // Sylvian (lateral) fissure
  {d: 'M 252 308 C 296 290, 356 268, 428 248 C 466 238, 496 226, 520 206', primary: true, delay: 0.12},
  // Central sulcus (Rolando)
  {d: 'M 392 66 C 384 114, 370 164, 352 218 C 344 242, 340 258, 336 270', primary: true, delay: 0.18},
  // Precentral & frontal sulci
  {d: 'M 342 74 C 334 124, 322 174, 306 226', delay: 0.24},
  {d: 'M 178 168 C 224 134, 286 114, 346 118', delay: 0.28},
  {d: 'M 164 214 C 216 184, 278 172, 334 186', delay: 0.34},
  {d: 'M 188 262 C 234 236, 282 228, 324 238', delay: 0.38},
  {d: 'M 232 106 C 246 136, 252 164, 246 196', delay: 0.42},
  // Parietal & occipital sulci
  {d: 'M 442 66 C 434 114, 422 162, 404 208', delay: 0.26},
  {d: 'M 424 138 C 476 126, 528 136, 574 166', delay: 0.32},
  {d: 'M 544 102 C 556 146, 560 192, 548 238', primary: true, delay: 0.36},
  {d: 'M 568 188 C 602 192, 628 214, 636 244', delay: 0.44},
  {d: 'M 532 256 C 574 262, 610 274, 626 292', delay: 0.48},
  // Superior & inferior temporal sulci
  {d: 'M 272 324 C 328 308, 392 288, 456 264 C 488 252, 514 242, 536 232', delay: 0.3},
  {d: 'M 294 344 C 350 334, 404 316, 454 294', delay: 0.4},
];

// 36 Anatomically Positioned Synaptic Nodes inside Cortex, Thalamus, Cerebellum & Brainstem
const NEURAL_NODES: NeuralNode[] = [
  // Deep Subcortical Hubs (0..4)
  {id: 'thalamus', x: 410, y: 248, r: 3.1, layer: 'hub'},
  {id: 'callosum-ant', x: 312, y: 204, r: 2.4, layer: 'deep'},
  {id: 'callosum-mid', x: 392, y: 174, r: 2.5, layer: 'hub'},
  {id: 'callosum-post', x: 472, y: 192, r: 2.4, layer: 'deep'},
  {id: 'midbrain', x: 418, y: 332, r: 2.7, layer: 'hub'},

  // Prefrontal & Frontal Lobe (5..13)
  {id: 'prefrontal-pole', x: 168, y: 224, r: 2.4, layer: 'cortex'},
  {id: 'orbitofrontal', x: 208, y: 288, r: 2.2, layer: 'cortex'},
  {id: 'dlpfc-ant', x: 202, y: 158, r: 2.3, layer: 'cortex'},
  {id: 'dlpfc-sup', x: 266, y: 108, r: 2.4, layer: 'cortex'},
  {id: 'broca', x: 262, y: 264, r: 2.5, layer: 'hub'},
  {id: 'premotor-sup', x: 326, y: 92, r: 2.3, layer: 'cortex'},
  {id: 'premotor-mid', x: 306, y: 156, r: 2.2, layer: 'cortex'},
  {id: 'motor-sup', x: 378, y: 82, r: 2.5, layer: 'cortex'},
  {id: 'motor-inf', x: 354, y: 206, r: 2.3, layer: 'cortex'},

  // Parietal Lobe (14..19)
  {id: 'sensory-sup', x: 432, y: 82, r: 2.4, layer: 'cortex'},
  {id: 'sensory-mid', x: 418, y: 144, r: 2.4, layer: 'cortex'},
  {id: 'parietal-crown', x: 486, y: 88, r: 2.5, layer: 'hub'},
  {id: 'supramarginal', x: 454, y: 212, r: 2.4, layer: 'cortex'},
  {id: 'angular', x: 516, y: 168, r: 2.5, layer: 'hub'},
  {id: 'precuneus', x: 538, y: 118, r: 2.2, layer: 'cortex'},

  // Occipital / Visual Cortex (20..24)
  {id: 'occipital-sup', x: 590, y: 152, r: 2.3, layer: 'cortex'},
  {id: 'v1-pole', x: 630, y: 220, r: 2.6, layer: 'hub'},
  {id: 'v2-mid', x: 582, y: 218, r: 2.3, layer: 'cortex'},
  {id: 'occipital-inf', x: 598, y: 282, r: 2.2, layer: 'cortex'},
  {id: 'lingula', x: 534, y: 282, r: 2.1, layer: 'cortex'},

  // Temporal Lobe (25..29)
  {id: 'temporal-pole', x: 266, y: 322, r: 2.3, layer: 'cortex'},
  {id: 'auditory-sup', x: 344, y: 294, r: 2.5, layer: 'hub'},
  {id: 'wernicke', x: 446, y: 274, r: 2.5, layer: 'hub'},
  {id: 'temporal-mid', x: 324, y: 336, r: 2.2, layer: 'cortex'},
  {id: 'temporal-inf', x: 392, y: 328, r: 2.2, layer: 'cortex'},

  // Cerebellum & Brainstem (30..35)
  {id: 'cerebellum-ant', x: 484, y: 352, r: 2.3, layer: 'cortex'},
  {id: 'cerebellum-mid', x: 544, y: 356, r: 2.4, layer: 'hub'},
  {id: 'cerebellum-post', x: 582, y: 374, r: 2.1, layer: 'cortex'},
  {id: 'cerebellum-inf', x: 522, y: 398, r: 2.2, layer: 'cortex'},
  {id: 'pons', x: 422, y: 388, r: 2.4, layer: 'deep'},
  {id: 'medulla', x: 436, y: 454, r: 2.1, layer: 'deep'},
];

// Anatomical Connectivity Pairs: [startIdx, endIdx, arcOffset, layer, delay]
const TRACT_SPECS: [number, number, number, 'deep' | 'association' | 'fine', number][] = [
  // Thalamocortical radiations (deep hubs -> cortex)
  [0, 1, -18, 'deep', 0.16],
  [0, 2, -12, 'deep', 0.18],
  [0, 3, -10, 'deep', 0.2],
  [0, 9, -22, 'deep', 0.24],
  [0, 13, -14, 'deep', 0.26],
  [0, 15, -10, 'deep', 0.28],
  [0, 18, 12, 'deep', 0.3],
  [0, 22, 16, 'deep', 0.34],
  [0, 26, 18, 'deep', 0.32],
  [0, 27, 10, 'deep', 0.28],
  [0, 4, 4, 'deep', 0.15],

  // Callosal & Anterior-Posterior Arcuate Fasciculus
  [1, 2, -16, 'deep', 0.2],
  [2, 3, -16, 'deep', 0.22],
  [1, 7, -18, 'deep', 0.28],
  [1, 11, -12, 'deep', 0.3],
  [2, 12, -10, 'deep', 0.32],
  [2, 14, -8, 'deep', 0.34],
  [3, 19, -12, 'deep', 0.36],
  [3, 22, 8, 'deep', 0.38],

  // Superior Longitudinal & Arcuate Association Tracts
  [9, 13, -20, 'association', 0.34],
  [13, 17, -22, 'association', 0.38],
  [17, 27, 18, 'association', 0.42],
  [27, 26, 16, 'association', 0.44],
  [26, 9, -16, 'association', 0.4],
  [7, 11, -18, 'association', 0.36],
  [11, 15, -18, 'association', 0.4],
  [15, 18, -16, 'association', 0.44],
  [18, 22, -12, 'association', 0.48],
  [22, 21, -10, 'association', 0.52],

  // Frontal & Prefrontal Cortical Web
  [5, 7, -18, 'association', 0.42],
  [5, 6, 14, 'association', 0.45],
  [5, 9, 12, 'fine', 0.5],
  [6, 9, 10, 'association', 0.46],
  [7, 8, -16, 'association', 0.44],
  [8, 10, -14, 'association', 0.46],
  [10, 12, -12, 'association', 0.48],
  [10, 11, 10, 'fine', 0.52],
  [11, 12, -10, 'fine', 0.54],
  [8, 11, 14, 'fine', 0.56],
  [9, 11, -10, 'fine', 0.55],

  // Parietal & Sensorimotor Network
  [12, 14, -14, 'association', 0.46],
  [14, 16, -14, 'association', 0.48],
  [16, 19, -12, 'association', 0.5],
  [14, 15, 10, 'fine', 0.54],
  [15, 16, -10, 'fine', 0.56],
  [15, 17, 12, 'fine', 0.58],
  [16, 18, 14, 'association', 0.52],
  [19, 18, 10, 'fine', 0.56],

  // Visual / Occipital Network
  [19, 20, -14, 'association', 0.54],
  [20, 21, -14, 'association', 0.58],
  [20, 22, 12, 'fine', 0.6],
  [21, 23, 14, 'association', 0.62],
  [22, 23, 12, 'fine', 0.64],
  [22, 24, 14, 'fine', 0.62],
  [23, 24, 10, 'association', 0.6],
  [18, 20, -12, 'fine', 0.58],
  [27, 24, 14, 'association', 0.56],

  // Temporal Association Tracts
  [6, 25, 16, 'association', 0.48],
  [25, 26, -12, 'association', 0.5],
  [25, 28, 12, 'association', 0.52],
  [26, 28, 10, 'fine', 0.56],
  [28, 29, 12, 'association', 0.56],
  [29, 27, 10, 'association', 0.54],
  [29, 24, 16, 'fine', 0.62],

  // Cerebellar-Pontine & Brainstem Tracts
  [4, 34, -8, 'deep', 0.34],
  [34, 35, -6, 'deep', 0.42],
  [4, 30, -10, 'association', 0.46],
  [34, 30, 10, 'association', 0.48],
  [30, 31, -12, 'association', 0.54],
  [31, 32, -10, 'association', 0.58],
  [31, 33, 12, 'association', 0.6],
  [30, 33, 14, 'fine', 0.62],
  [32, 33, 10, 'fine', 0.64],
];

function evalCubicBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number,
): Point2D {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

function buildTracts(): NeuralTract[] {
  return TRACT_SPECS.map(([startIdx, endIdx, arcOffset, layer, revealDelay]) => {
    const a = NEURAL_NODES[startIdx];
    const b = NEURAL_NODES[endIdx];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular normal for organic anatomical curvature
    const nx = -dy / len;
    const ny = dx / len;

    const p0 = {x: a.x, y: a.y};
    const p3 = {x: b.x, y: b.y};
    const p1 = {
      x: a.x + dx * 0.34 + nx * arcOffset,
      y: a.y + dy * 0.34 + ny * arcOffset,
    };
    const p2 = {
      x: a.x + dx * 0.68 + nx * arcOffset * 0.85,
      y: a.y + dy * 0.68 + ny * arcOffset * 0.85,
    };

    const d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
    const samples: Point2D[] = [];
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      samples.push(evalCubicBezier(p0, p1, p2, p3, s / steps));
    }

    return {
      p0,
      p1,
      p2,
      p3,
      startIdx,
      endIdx,
      layer,
      revealDelay,
      d,
      samples,
    };
  });
}

function sampleTractPoint(samples: Point2D[], t: number): Point2D {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (samples.length - 1);
  const i0 = Math.floor(scaled);
  const i1 = Math.min(samples.length - 1, i0 + 1);
  const frac = scaled - i0;
  const a = samples[i0];
  const b = samples[i1];
  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
  };
}

export function NeuralBrainVisual({reducedMotion}: NeuralBrainVisualProps) {
  const tracts = useMemo(() => buildTracts(), []);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const brainLayerRef = useRef<SVGGElement | null>(null);
  const deepLayerRef = useRef<SVGGElement | null>(null);

  const tractPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const sulcusPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const nodeCoreRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nodeHaloRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pulseHeadRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pulseGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pulseTrailRefs = useRef<(SVGPolylineElement | null)[]>([]);

  // Pointer target for gentle scientific parallax
  const pointerRef = useRef({targetX: 0, targetY: 0, curX: 0, curY: 0});

  const initialSignals = useMemo<SignalRunner[]>(() => {
    // Spread 22 signals across deep, association, and cerebellar/frontal pathways
    const chosenIndices = [
      0, 2, 5, 7, 9, 11, 14, 17, 19, 21, 23, 25, 27, 29, 32, 36, 40, 44, 48, 52, 57, 64,
    ].filter((idx) => idx < tracts.length);

    return chosenIndices.map((tractIdx, idx) => ({
      tractIdx,
      progress: (idx * 0.19) % 1,
      speed: 0.28 + (idx % 5) * 0.055,
      pauseTimer: (idx % 4) * 0.14,
      isAmber: idx === 3 || idx === 9 || idx === 15 || idx === 20, // restrained ~18% warm amber firing signals
      reverse: idx % 3 === 1,
    }));
  }, [tracts.length]);

  // Measure path lengths for clean progressive draw-in reveal
  useEffect(() => {
    const revealPaths = [...sulcusPathRefs.current, ...tractPathRefs.current];

    if (reducedMotion) {
      revealPaths.forEach((el) => {
        if (!el) return;
        el.style.strokeDasharray = 'none';
        el.style.strokeDashoffset = '0';
        el.style.opacity = '';
      });
      return;
    }

    revealPaths.forEach((el) => {
      if (!el) return;
      const len = el.getTotalLength();
      const delay = Number(el.dataset.delay || '0');
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      el.style.transition = `stroke-dashoffset 1.25s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, opacity 0.9s ease-out ${delay}s`;
    });

    const rafId = requestAnimationFrame(() => {
      revealPaths.forEach((el) => {
        if (!el) return;
        el.style.strokeDashoffset = '0';
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, tracts]);

  // Smooth 60fps neural signal propagation, synaptic excitation & gentle depth motion
  useEffect(() => {
    if (reducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, {passive: true});

    const signals: SignalRunner[] = initialSignals.map((s) => ({...s}));
    const nodeEnergy = new Float32Array(NEURAL_NODES.length);
    let lastTime = performance.now();
    let startTime = lastTime;
    let burstTimer = 0.9;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Global reveal fade for active signals so they emerge naturally after initial contour
      const signalGlobalAlpha = Math.min(1, Math.max(0, (elapsed - 0.55) / 0.85));

      // Gentle pointer damping & calm organic float
      const ptr = pointerRef.current;
      ptr.curX += (ptr.targetX - ptr.curX) * Math.min(1, dt * 3.5);
      ptr.curY += (ptr.targetY - ptr.curY) * Math.min(1, dt * 3.5);

      const floatY = Math.sin(elapsed * 0.72) * 3.2;
      const floatX = Math.cos(elapsed * 0.45) * 1.4;

      if (brainLayerRef.current) {
        brainLayerRef.current.setAttribute(
          'transform',
          `translate(${(floatX + ptr.curX * 6).toFixed(2)}, ${(floatY + ptr.curY * 4).toFixed(2)})`,
        );
      }
      if (deepLayerRef.current) {
        deepLayerRef.current.setAttribute(
          'transform',
          `translate(${(-ptr.curX * 2.5).toFixed(2)}, ${(-ptr.curY * 1.8).toFixed(2)})`,
        );
      }

      // Decay synaptic node excitation smoothly
      const decay = Math.exp(-dt * 3.1);
      for (let n = 0; n < nodeEnergy.length; n++) {
        nodeEnergy[n] *= decay;
      }

      // Occasional coordinated firing burst across key hubs
      burstTimer -= dt;
      if (burstTimer <= 0) {
        burstTimer = 1.4 + Math.random() * 1.2;
        const burstNode = Math.floor(Math.random() * NEURAL_NODES.length);
        nodeEnergy[burstNode] = Math.min(1, nodeEnergy[burstNode] + 0.85);
      }

      // Advance each neural signal along its cubic Bezier curve
      for (let i = 0; i < signals.length; i++) {
        const sig = signals[i];
        const tract = tracts[sig.tractIdx];

        const head = pulseHeadRefs.current[i];
        const glow = pulseGlowRefs.current[i];
        const trail = pulseTrailRefs.current[i];

        if (sig.pauseTimer > 0) {
          sig.pauseTimer -= dt;
          if (head) head.setAttribute('opacity', '0');
          if (glow) glow.setAttribute('opacity', '0');
          if (trail) trail.setAttribute('opacity', '0');
          continue;
        }

        sig.progress += sig.speed * dt;
        if (sig.progress >= 1) {
          const arrivalNode = sig.reverse ? tract.startIdx : tract.endIdx;
          nodeEnergy[arrivalNode] = Math.min(1, nodeEnergy[arrivalNode] + (sig.isAmber ? 1.0 : 0.72));

          // Reassign occasionally to a connected outgoing tract for organic wandering
          const candidates: number[] = [];
          for (let t = 0; t < tracts.length; t++) {
            if (tracts[t].startIdx === arrivalNode || tracts[t].endIdx === arrivalNode) {
              candidates.push(t);
            }
          }
          if (candidates.length > 0) {
            const nextTractIdx = candidates[Math.floor(Math.random() * candidates.length)];
            sig.tractIdx = nextTractIdx;
            sig.reverse = tracts[nextTractIdx].endIdx === arrivalNode;
          }
          sig.progress = 0;
          sig.pauseTimer = 0.12 + Math.random() * 0.45;
          continue;
        }

        const tPos = sig.reverse ? 1 - sig.progress : sig.progress;
        const arcEnv = Math.sin(sig.progress * Math.PI);
        const pt = sampleTractPoint(tract.samples, tPos);
        const alpha = arcEnv * signalGlobalAlpha;

        if (head) {
          head.setAttribute('cx', pt.x.toFixed(1));
          head.setAttribute('cy', pt.y.toFixed(1));
          head.setAttribute('r', (sig.isAmber ? 2.4 + arcEnv * 1.4 : 2.0 + arcEnv * 1.1).toFixed(2));
          head.setAttribute('opacity', (alpha * 0.95).toFixed(3));
        }

        if (glow) {
          glow.setAttribute('cx', pt.x.toFixed(1));
          glow.setAttribute('cy', pt.y.toFixed(1));
          glow.setAttribute('r', (sig.isAmber ? 6.5 + arcEnv * 4.5 : 5.5 + arcEnv * 3.5).toFixed(2));
          glow.setAttribute('opacity', (alpha * (sig.isAmber ? 0.36 : 0.28)).toFixed(3));
        }

        if (trail) {
          const dir = sig.reverse ? 1 : -1;
          const tailPoints: string[] = [];
          for (let k = 0; k < 5; k++) {
            const sampleT = tPos + dir * k * 0.042;
            if (sampleT < 0 || sampleT > 1) continue;
            const tp = sampleTractPoint(tract.samples, sampleT);
            tailPoints.push(`${tp.x.toFixed(1)},${tp.y.toFixed(1)}`);
          }
          trail.setAttribute('points', tailPoints.join(' '));
          trail.setAttribute('opacity', (alpha * 0.72).toFixed(3));
        }
      }

      // Update synaptic node core & halo radii/opacity based on excitation + subtle baseline pulse
      for (let n = 0; n < NEURAL_NODES.length; n++) {
        const node = NEURAL_NODES[n];
        const energy = nodeEnergy[n];
        const ambientPulse = 0.5 + 0.5 * Math.sin(elapsed * 1.35 + n * 0.85);
        const nodeReveal = Math.min(1, Math.max(0, (elapsed - 0.32 - (n % 8) * 0.06) / 0.65));

        const core = nodeCoreRefs.current[n];
        const halo = nodeHaloRefs.current[n];
        if (core) {
          core.setAttribute('r', (node.r * (0.85 + ambientPulse * 0.15 + energy * 0.45)).toFixed(2));
          core.setAttribute('opacity', (nodeReveal * Math.min(1, 0.56 + ambientPulse * 0.22 + energy * 0.4)).toFixed(3));
        }
        if (halo) {
          halo.setAttribute('r', (node.r * (2.3 + ambientPulse * 0.5 + energy * 2.2)).toFixed(2));
          halo.setAttribute('opacity', (nodeReveal * Math.min(0.65, 0.14 + ambientPulse * 0.1 + energy * 0.38)).toFixed(3));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion, tracts, initialSignals]);

  return (
    <div ref={rootRef} className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 800 540"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full max-h-full max-w-[min(94vw,860px)] overflow-visible"
        role="img"
        aria-label="Anatomical neural network visualization of the human brain"
      >
        <defs>
          {/* Ambient radial indigo backdrop behind the brain */}
          <radialGradient id="synapse-brain-ambient" cx="50%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#2A3E9E" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#1D226B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#040714" stopOpacity="0" />
          </radialGradient>

          {/* Translucent glass cortex fill */}
          <radialGradient id="synapse-brain-cortex-fill" cx="46%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#3B5BFF" stopOpacity="0.19" />
            <stop offset="52%" stopColor="#1E2870" stopOpacity="0.16" />
            <stop offset="86%" stopColor="#141B4D" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#5D84FF" stopOpacity="0.28" />
          </radialGradient>

          {/* Subcortical inner white-matter gradient */}
          <radialGradient id="synapse-brain-inner-core" cx="48%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#6D5BFF" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#2E3C9E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#141A48" stopOpacity="0.04" />
          </radialGradient>

          {/* Restrained warm amber + violet deep thalamic focal warmth */}
          <radialGradient id="synapse-brain-thalamus-warm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5B563" stopOpacity="0.24" />
            <stop offset="42%" stopColor="#7C5CFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1B246B" stopOpacity="0" />
          </radialGradient>

          {/* Edge & pathway gradients */}
          <linearGradient id="synapse-brain-edge-stroke" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#78A8FF" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#7A63FF" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#5A92FF" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id="synapse-brain-sulcus-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#68A4FF" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#7B61FF" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#4F7EFF" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="synapse-brain-tract-electric" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.52" />
            <stop offset="50%" stopColor="#7A64FF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#94BFFF" stopOpacity="0.55" />
          </linearGradient>

          <linearGradient id="synapse-brain-tract-indigo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2F3FA8" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#6654E8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#5C8BFF" stopOpacity="0.4" />
          </linearGradient>

          <filter id="synapse-brain-glow-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="synapse-brain-glow-pulse" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <clipPath id="synapse-brain-cortex-clip">
            <path d={CORTEX_OUTLINE_PATH} />
          </clipPath>
        </defs>

        {/* Subtle ambient field */}
        <ellipse cx="406" cy="248" rx="310" ry="222" fill="url(#synapse-brain-ambient)" />

        {/* Subtle scientific stereotactic calibration ticks */}
        <g stroke="#34449B" strokeWidth="0.85" opacity="0.24" fill="none">
          <path d="M 118 88 L 118 66 L 140 66" />
          <path d="M 678 88 L 678 66 L 656 66" />
          <path d="M 118 456 L 118 478 L 140 478" />
          <path d="M 678 456 L 678 478 L 656 478" />
          <line x1="138" y1="252" x2="152" y2="252" />
          <line x1="648" y1="252" x2="662" y2="252" />
        </g>

        {/* Main 2.5D Animated Brain Assembly */}
        <g ref={brainLayerRef}>
          {/* Layer 1: Deep Subcortical Shell & Parallax Core */}
          <g ref={deepLayerRef}>
            {/* Brainstem */}
            <path
              d={BRAINSTEM_OUTLINE_PATH}
              fill="url(#synapse-brain-inner-core)"
              stroke="url(#synapse-brain-edge-stroke)"
              strokeOpacity="0.48"
              strokeWidth="1.2"
            />
            <g stroke="#5B86FF" strokeOpacity="0.32" strokeWidth="0.95" fill="none">
              {BRAINSTEM_FIBER_PATHS.map((d, idx) => (
                <path key={`stem-${idx}`} d={d} />
              ))}
            </g>

            {/* Cerebellum + parallel horizontal folia */}
            <path
              d={CEREBELLUM_OUTLINE_PATH}
              fill="url(#synapse-brain-inner-core)"
              stroke="url(#synapse-brain-edge-stroke)"
              strokeOpacity="0.56"
              strokeWidth="1.25"
            />
            <g stroke="#7A9CFF" strokeOpacity="0.38" strokeWidth="0.95" fill="none">
              {CEREBELLUM_FOLIA_PATHS.map((d, idx) => (
                <path key={`folia-${idx}`} d={d} />
              ))}
            </g>

            {/* Inner White-Matter & Corpus Callosum */}
            <path
              d={INNER_WHITE_MATTER_PATH}
              fill="url(#synapse-brain-inner-core)"
              stroke="#4C58C9"
              strokeOpacity="0.22"
              strokeWidth="0.9"
            />
            <path
              d={CORPUS_CALLOSUM_PATH}
              fill="#4652C8"
              fillOpacity="0.16"
              stroke="#7B7BFF"
              strokeOpacity="0.36"
              strokeWidth="1"
            />

            {/* Subtle restrained warm amber focal glow inside deep thalamic relay */}
            <ellipse cx="410" cy="248" rx="68" ry="44" fill="url(#synapse-brain-thalamus-warm)" />
          </g>

          {/* Layer 2: Outer Translucent Glass Cortex */}
          <path
            d={CORTEX_OUTLINE_PATH}
            fill="url(#synapse-brain-cortex-fill)"
            stroke="url(#synapse-brain-edge-stroke)"
            strokeWidth="1.65"
            filter="url(#synapse-brain-glow-soft)"
          />

          {/* Subtle internal cortical coordinate arc lines clipped inside cortex */}
          <g clipPath="url(#synapse-brain-cortex-clip)" stroke="#4D66D9" strokeOpacity="0.1" strokeWidth="0.7" fill="none">
            <ellipse cx="395" cy="222" rx="190" ry="125" />
            <ellipse cx="395" cy="222" rx="135" ry="86" />
          </g>

          {/* Layer 3: Anatomical Cortical Sulci & Gyri */}
          <g fill="none" strokeLinecap="round">
            {CORTICAL_SULCI_PATHS.map((sulcus, idx) => (
              <path
                key={`sulcus-${idx}`}
                ref={(el) => {
                  sulcusPathRefs.current[idx] = el;
                }}
                data-delay={sulcus.delay}
                d={sulcus.d}
                stroke="url(#synapse-brain-sulcus-stroke)"
                strokeWidth={sulcus.primary ? 1.7 : 1.15}
                opacity={sulcus.primary ? 0.68 : 0.44}
              />
            ))}
          </g>

          {/* Layer 4: Layered Translucent Neural Fibre Pathways */}
          <g fill="none" strokeLinecap="round">
            {tracts.map((tract, idx) => (
              <path
                key={`tract-${idx}`}
                ref={(el) => {
                  tractPathRefs.current[idx] = el;
                }}
                data-delay={tract.revealDelay}
                d={tract.d}
                stroke={
                  tract.layer === 'deep'
                    ? 'url(#synapse-brain-tract-indigo)'
                    : 'url(#synapse-brain-tract-electric)'
                }
                strokeWidth={
                  tract.layer === 'association' ? 1.25 : tract.layer === 'deep' ? 1.0 : 0.78
                }
                opacity={
                  tract.layer === 'association' ? 0.62 : tract.layer === 'deep' ? 0.44 : 0.34
                }
              />
            ))}
          </g>

          {/* Layer 5: Travelling Electrical Signals & Tapered Trails */}
          <g>
            {initialSignals.map((sig, idx) => {
              const trailColor = sig.isAmber ? '#F5B563' : '#73B4FF';
              const coreColor = sig.isAmber ? '#FFE6BA' : '#EAF3FF';
              const glowColor = sig.isAmber ? '#F4A64A' : '#5E9EFF';
              return (
                <g key={`sig-${idx}`}>
                  <polyline
                    ref={(el) => {
                      pulseTrailRefs.current[idx] = el;
                    }}
                    fill="none"
                    stroke={trailColor}
                    strokeWidth={sig.isAmber ? 2.1 : 1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0"
                  />
                  <circle
                    ref={(el) => {
                      pulseGlowRefs.current[idx] = el;
                    }}
                    r="6"
                    fill={glowColor}
                    opacity="0"
                  />
                  <circle
                    ref={(el) => {
                      pulseHeadRefs.current[idx] = el;
                    }}
                    r="2.4"
                    fill={coreColor}
                    filter="url(#synapse-brain-glow-pulse)"
                    opacity="0"
                  />
                </g>
              );
            })}
          </g>

          {/* Layer 6: Anatomical Synaptic Nodes */}
          <g>
            {NEURAL_NODES.map((node, idx) => {
              const isHub = node.layer === 'hub';
              const haloColor = isHub ? '#7B6BFF' : '#4E8EFF';
              const coreColor = isHub ? '#DCE9FF' : '#96BEFF';
              return (
                <g key={node.id}>
                  <circle
                    ref={(el) => {
                      nodeHaloRefs.current[idx] = el;
                    }}
                    cx={node.x}
                    cy={node.y}
                    r={node.r * 2.4}
                    fill={haloColor}
                    opacity={reducedMotion ? 0.22 : 0}
                  />
                  <circle
                    ref={(el) => {
                      nodeCoreRefs.current[idx] = el;
                    }}
                    cx={node.x}
                    cy={node.y}
                    r={node.r}
                    fill={coreColor}
                    opacity={reducedMotion ? 0.78 : 0}
                  />
                </g>
              );
            })}
          </g>
        </g>
      </svg>
    </div>
  );
}
