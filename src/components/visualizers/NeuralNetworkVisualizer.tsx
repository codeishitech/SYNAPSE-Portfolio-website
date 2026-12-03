import {useEffect, useRef, useState} from 'react';
import {Pause, Play, Zap} from 'lucide-react';
import {useReducedMotionPreference} from '../../utils/webgl';

type NetworkPreset = 'v1-encoding' | 'eeg-bci' | 'transfer-ocr';

interface SignalPacket {
  layer: number;
  srcIdx: number;
  dstIdx: number;
  progress: number;
  speed: number;
  isCyan: boolean;
  intensity: number;
}

const TOPOLOGIES: Record<
  NetworkPreset,
  {label: string; layers: number[]; layerNames: string[]; caption: string}
> = {
  'v1-encoding': {
    label: 'Cortical V1 Forward Encoding',
    layers: [5, 7, 5, 4, 2],
    layerNames: ['Retinal Patch', 'VGG Conv3', 'RF Spatial Crop', 'RidgeCV', 'V1 Units'],
    caption:
      'Asynchronous signal propagation illustrating localized visual patch encoding along V1 receptive-field pathways.',
  },
  'eeg-bci': {
    label: 'MotorMind EEG-BCI Graph',
    layers: [6, 5, 4, 3, 2],
    layerNames: ['64-Ch EDF', '8–30 Hz', 'Temporal Conv', 'Spatial Filter', 'T1 / T2 Class'],
    caption:
      'Temporal-spatial filtering pathway distinguishing left-hand (T1) and right-hand (T2) motor imagery.',
  },
  'transfer-ocr': {
    label: '52-Class Transfer Backbone',
    layers: [5, 8, 6, 4, 3],
    layerNames: ['128×128 Otsu', 'CNN Blocks', 'Pooled Feat.', 'Shared Head', '52 Classes'],
    caption:
      'Shared classification head over frozen and fine-tuned convolutional feature extractors.',
  },
};

function evalQuadBezier(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number,
): {x: number; y: number} {
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  };
}

export function NeuralNetworkVisualizer() {
  const reducedMotion = useReducedMotionPreference();
  const [preset, setPreset] = useState<NetworkPreset>('v1-encoding');
  const [playing, setPlaying] = useState(!reducedMotion);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const simRef = useRef<{
    preset: NetworkPreset;
    nodeEnergy: number[][];
    packets: SignalPacket[];
    spawnClock: number;
    inputCursor: number;
    lastTs: number;
  }>({
    preset: 'v1-encoding',
    nodeEnergy: [],
    packets: [],
    spawnClock: 0,
    inputCursor: 0,
    lastTs: 0,
  });

  const topo = TOPOLOGIES[preset];

  const seedInitialSignals = (targetPreset: NetworkPreset, burst = false) => {
    const layers = TOPOLOGIES[targetPreset].layers;
    const nodeEnergy = layers.map((count) => Array(count).fill(0));
    const packets: SignalPacket[] = [];

    if (burst) {
      // Staggered multi-node input wave (never all at identical progress)
      for (let s = 0; s < layers[0]; s++) {
        const dstA = (s * 2) % layers[1];
        const dstB = (s + 1) % layers[1];
        nodeEnergy[0][s] = 0.72;
        packets.push({
          layer: 0,
          srcIdx: s,
          dstIdx: dstA,
          progress: -s * 0.085,
          speed: 0.78 + ((s * 7) % 5) * 0.07,
          isCyan: s % 2 === 0,
          intensity: 0.95,
        });
        if (s % 2 === 0) {
          packets.push({
            layer: 0,
            srcIdx: s,
            dstIdx: dstB,
            progress: -s * 0.11 - 0.06,
            speed: 0.68 + (s % 3) * 0.09,
            isCyan: false,
            intensity: 0.75,
          });
        }
      }
    } else {
      // Organic resting cascade distributed across layers
      for (let l = 0; l < layers.length - 1; l++) {
        const count = Math.min(3, layers[l]);
        for (let k = 0; k < count; k++) {
          const srcIdx = (k * 2 + l) % layers[l];
          const dstIdx = (srcIdx + l + 1) % layers[l + 1];
          const p = 0.18 + ((k * 0.27 + l * 0.19) % 0.72);
          packets.push({
            layer: l,
            srcIdx,
            dstIdx,
            progress: p,
            speed: 0.65 + ((l + k) % 4) * 0.1,
            isCyan: (l + k) % 3 !== 0,
            intensity: 0.85,
          });
          if (p > 0.65) {
            nodeEnergy[l + 1][dstIdx] = 0.55;
          }
        }
      }
    }

    simRef.current = {
      preset: targetPreset,
      nodeEnergy,
      packets,
      spawnClock: 0,
      inputCursor: 0,
      lastTs: performance.now(),
    };
  };

  useEffect(() => {
    seedInitialSignals(preset, false);
  }, [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const drawFrame = (now: number) => {
      const sim = simRef.current;
      if (sim.preset !== preset || sim.nodeEnergy.length === 0) {
        seedInitialSignals(preset, false);
      }

      const dt = playing ? Math.min(0.045, Math.max(0.004, (now - sim.lastTs) / 1000)) : 0;
      sim.lastTs = now;

      const {layers, layerNames} = TOPOLOGIES[preset];

      if (playing && dt > 0) {
        // Decay all node membrane potentials smoothly
        const decay = Math.exp(-dt * 2.9);
        for (let l = 0; l < sim.nodeEnergy.length; l++) {
          for (let n = 0; n < sim.nodeEnergy[l].length; n++) {
            sim.nodeEnergy[l][n] *= decay;
          }
        }

        // Staggered spontaneous input stimulation (1–2 inputs at a time, never simultaneous)
        sim.spawnClock += dt;
        if (sim.spawnClock >= 0.42) {
          sim.spawnClock = 0;
          const srcIdx = sim.inputCursor % layers[0];
          sim.inputCursor = (sim.inputCursor + 2) % layers[0];
          const dstIdx = (srcIdx + (Math.floor(now * 0.01) % Math.max(1, layers[1] - 1))) % layers[1];
          sim.nodeEnergy[0][srcIdx] = Math.min(1, sim.nodeEnergy[0][srcIdx] + 0.72);
          sim.packets.push({
            layer: 0,
            srcIdx,
            dstIdx,
            progress: 0,
            speed: 0.68 + ((srcIdx + dstIdx) % 5) * 0.08,
            isCyan: (srcIdx + dstIdx) % 3 !== 0,
            intensity: 0.85,
          });
        }

        // Advance active packets & trigger downstream nodes on arrival
        const nextPackets: SignalPacket[] = [];
        for (let i = 0; i < sim.packets.length; i++) {
          const pkt = sim.packets[i];
          pkt.progress += dt * pkt.speed;

          if (pkt.progress >= 1) {
            const targetLayer = pkt.layer + 1;
            if (targetLayer < layers.length) {
              sim.nodeEnergy[targetLayer][pkt.dstIdx] = Math.min(
                1,
                sim.nodeEnergy[targetLayer][pkt.dstIdx] + 0.82 * pkt.intensity,
              );

              // Propagate to 1–2 downstream nodes with staggered speeds & slight offset
              if (targetLayer < layers.length - 1 && nextPackets.length < 48) {
                const nextCount = layers[targetLayer + 1];
                const primaryDst = (pkt.dstIdx + (pkt.layer % 2)) % nextCount;
                nextPackets.push({
                  layer: targetLayer,
                  srcIdx: pkt.dstIdx,
                  dstIdx: primaryDst,
                  progress: -0.04,
                  speed: 0.64 + ((pkt.dstIdx + targetLayer) % 5) * 0.09,
                  isCyan: targetLayer >= layers.length - 2 || pkt.isCyan,
                  intensity: Math.max(0.62, pkt.intensity * 0.94),
                });

                if ((pkt.dstIdx + pkt.layer) % 2 === 0) {
                  const secondaryDst = (primaryDst + 1) % nextCount;
                  nextPackets.push({
                    layer: targetLayer,
                    srcIdx: pkt.dstIdx,
                    dstIdx: secondaryDst,
                    progress: -0.14,
                    speed: 0.56 + (pkt.dstIdx % 4) * 0.08,
                    isCyan: !pkt.isCyan,
                    intensity: 0.68,
                  });
                }
              }
            }
          } else {
            nextPackets.push(pkt);
          }
        }
        sim.packets = nextPackets;
      }

      // Render to HiDPI canvas
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#080B18';
      ctx.fillRect(0, 0, width, height);

      const padX = Math.max(46, width * 0.08);
      const padTop = 28;
      const padBottom = 38;
      const usableW = width - padX * 2;
      const usableH = height - padTop - padBottom;

      const nodePositions: {x: number; y: number}[][] = layers.map((count, lIdx) => {
        const x = padX + (lIdx / (layers.length - 1)) * usableW;
        return Array.from({length: count}, (_, nIdx) => {
          const yStep = usableH / (count + 1);
          return {x, y: padTop + yStep * (nIdx + 1)};
        });
      });

      // 1. Resting curved synaptic edges (subtle architectural depth)
      for (let l = 0; l < nodePositions.length - 1; l++) {
        const fromLayer = nodePositions[l];
        const toLayer = nodePositions[l + 1];

        fromLayer.forEach((src, sIdx) => {
          toLayer.forEach((dst, dIdx) => {
            const weightGate = (sIdx + dIdx) % 3 === 0 ? 0.2 : 0.09;
            const midX = (src.x + dst.x) * 0.5;
            const bow = (((sIdx + dIdx) % 2 === 0 ? 1 : -1) * 8) + (sIdx - dIdx) * 1.4;
            const midY = (src.y + dst.y) * 0.5 + bow;

            ctx.strokeStyle = `rgba(114, 91, 255, ${weightGate})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.quadraticCurveTo(midX, midY, dst.x, dst.y);
            ctx.stroke();
          });
        });
      }

      // 2. Progressively illuminated active pathways + traveling signal impulses
      for (let i = 0; i < sim.packets.length; i++) {
        const pkt = sim.packets[i];
        if (pkt.progress < 0 || pkt.progress > 1) continue;
        const src = nodePositions[pkt.layer]?.[pkt.srcIdx];
        const dst = nodePositions[pkt.layer + 1]?.[pkt.dstIdx];
        if (!src || !dst) continue;

        const midX = (src.x + dst.x) * 0.5;
        const bow = (((pkt.srcIdx + pkt.dstIdx) % 2 === 0 ? 1 : -1) * 8) + (pkt.srcIdx - pkt.dstIdx) * 1.4;
        const midY = (src.y + dst.y) * 0.5 + bow;

        const head = evalQuadBezier(src.x, src.y, midX, midY, dst.x, dst.y, pkt.progress);
        const tailT = Math.max(0, pkt.progress - 0.36);
        const tail = evalQuadBezier(src.x, src.y, midX, midY, dst.x, dst.y, tailT);

        // Progressive axon illumination gradient behind impulse
        const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        const rgb = pkt.isCyan ? '53, 221, 245' : '157, 140, 255';
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(1, `rgba(${rgb}, ${0.72 * pkt.intensity})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const st = tailT + ((pkt.progress - tailT) * s) / steps;
          const pt = evalQuadBezier(src.x, src.y, midX, midY, dst.x, dst.y, st);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        // Soft glowing impulse orb
        const glowRadius = 5.5 * pkt.intensity;
        const orbGrad = ctx.createRadialGradient(head.x, head.y, 0.4, head.x, head.y, glowRadius);
        orbGrad.addColorStop(0, '#F8F9FF');
        orbGrad.addColorStop(0.45, `rgba(${rgb}, 0.9)`);
        orbGrad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Nodes that pulse organically when signals reach them
      nodePositions.forEach((layer, lIdx) => {
        layer.forEach((node, nIdx) => {
          const e = sim.nodeEnergy[lIdx]?.[nIdx] ?? 0;

          if (e > 0.05) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 8 + e * 7.5, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(53, 221, 245, ${e * 0.42})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(node.x, node.y, 5.2 + e * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = e > 0.28 ? `rgba(53, 221, 245, ${0.35 + e * 0.65})` : '#151A35';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = e > 0.25 ? '#F1F2FF' : lIdx === layers.length - 1 ? '#35DDF5' : '#725BFF';
          ctx.stroke();
        });

        ctx.fillStyle = '#929AB5';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(layerNames[lIdx], layer[0].x, height - 14);
      });

      ctx.restore();

      if (playing) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    simRef.current.lastTs = performance.now();
    drawFrame(simRef.current.lastTs);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [preset, playing]);

  const handleTriggerForwardPass = () => {
    seedInitialSignals(preset, true);
    if (!playing) {
      setPlaying(true);
    }
  };

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            Signal Propagation &amp; Topology Explorer
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            Interactive Neural Signal Architecture
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTriggerForwardPass}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#35DDF5]/50 bg-[#141D3D] px-3 py-1.5 text-xs font-medium text-[#35DDF5] hover:bg-[#19244B] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Trigger Forward Pass</span>
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232D58] bg-[#080B18] px-3 py-1.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 active:scale-[0.98] transition-all cursor-pointer"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(TOPOLOGIES) as NetworkPreset[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setPreset(key)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${
              preset === key
                ? 'border-[#725BFF] bg-[#171E42] text-[#F1F2FF]'
                : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            {TOPOLOGIES[key].label}
          </button>
        ))}
      </div>

      <div className="h-64 w-full overflow-hidden rounded-lg border border-[#1E2547] bg-[#080B18]">
        <canvas ref={canvasRef} className="h-full w-full block" />
      </div>

      <p className="text-xs text-[#929AB5]">{topo.caption}</p>
    </div>
  );
}
