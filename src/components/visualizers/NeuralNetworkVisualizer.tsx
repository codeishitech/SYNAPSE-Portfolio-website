import {useEffect, useRef, useState} from 'react';
import {Pause, Play, Zap} from 'lucide-react';
import {useReducedMotionPreference} from '../../utils/webgl';

type NetworkPreset = 'v1-encoding' | 'eeg-bci' | 'transfer-ocr';

const TOPOLOGIES: Record<
  NetworkPreset,
  {label: string; layers: number[]; layerNames: string[]; caption: string}
> = {
  'v1-encoding': {
    label: 'Cortical V1 Forward Encoding',
    layers: [5, 7, 5, 4, 2],
    layerNames: ['Retinal Patch', 'VGG Conv3', 'RF Spatial Crop', 'RidgeCV', 'V1 Units'],
    caption: 'Signal propagation illustrating visual patch encoding restricted to localized V1 receptive-field coordinates.',
  },
  'eeg-bci': {
    label: 'MotorMind EEG-BCI Graph',
    layers: [6, 5, 4, 3, 2],
    layerNames: ['64-Ch EDF', '8–30 Hz', 'Temporal Conv', 'Spatial Filter', 'T1 / T2 Class'],
    caption: 'Temporal-spatial filtering pathway distinguishing left-hand (T1) and right-hand (T2) motor imagery.',
  },
  'transfer-ocr': {
    label: '52-Class Transfer Backbone',
    layers: [5, 8, 6, 4, 3],
    layerNames: ['128×128 Otsu', 'CNN Blocks', 'Pooled Feat.', 'Shared Head', '52 Classes'],
    caption: 'Shared classification head over frozen and fine-tuned convolutional feature extractors.',
  },
};

export function NeuralNetworkVisualizer() {
  const reducedMotion = useReducedMotionPreference();
  const [preset, setPreset] = useState<NetworkPreset>('v1-encoding');
  const [playing, setPlaying] = useState(!reducedMotion);
  const [pulseWave, setPulseWave] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const topo = TOPOLOGIES[preset];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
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

      const {layers, layerNames} = TOPOLOGIES[preset];
      const padX = Math.max(46, width * 0.08);
      const padTop = 32;
      const padBottom = 38;
      const usableW = width - padX * 2;
      const usableH = height - padTop - padBottom;

      // Compute node coordinates
      const nodePositions: {x: number; y: number}[][] = layers.map((count, lIdx) => {
        const x = padX + (lIdx / (layers.length - 1)) * usableW;
        return Array.from({length: count}, (_, nIdx) => {
          const yStep = usableH / (count + 1);
          return {x, y: padTop + yStep * (nIdx + 1)};
        });
      });

      const activeWavePos = (time * 0.55 + pulseWave * 0.25) % 1.25;

      // Draw edges + synaptic pulses
      for (let l = 0; l < nodePositions.length - 1; l++) {
        const fromLayer = nodePositions[l];
        const toLayer = nodePositions[l + 1];
        const layerT = l / (nodePositions.length - 1);

        fromLayer.forEach((src, sIdx) => {
          toLayer.forEach((dst, dIdx) => {
            const weightGate = ((sIdx + dIdx) % 3 === 0) ? 0.26 : 0.11;
            ctx.strokeStyle = `rgba(114, 91, 255, ${weightGate})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(dst.x, dst.y);
            ctx.stroke();

            // Traveling pulse dot along selected pathways
            if ((sIdx + dIdx + l) % 2 === 0) {
              const localProgress = (activeWavePos * (layers.length - 1)) - l;
              if (localProgress >= 0 && localProgress <= 1) {
                const px = src.x + (dst.x - src.x) * localProgress;
                const py = src.y + (dst.y - src.y) * localProgress;
                ctx.fillStyle = layerT > 0.5 ? '#35DDF5' : '#A996FF';
                ctx.beginPath();
                ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
        });
      }

      // Draw nodes & layer labels
      nodePositions.forEach((layer, lIdx) => {
        const layerProgress = lIdx / (layers.length - 1);
        const excitation = Math.max(0, 1 - Math.abs(activeWavePos - layerProgress * 0.9) * 4.2);

        layer.forEach((node) => {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 5.5 + excitation * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = excitation > 0.35 ? '#35DDF5' : '#151A35';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = lIdx === layers.length - 1 ? '#35DDF5' : '#725BFF';
          ctx.stroke();
        });

        ctx.fillStyle = '#929AB5';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(layerNames[lIdx], layer[0].x, height - 14);
      });

      ctx.restore();

      if (playing) {
        time += 0.016;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [preset, playing, pulseWave]);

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
            onClick={() => setPulseWave((p) => p + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#35DDF5]/50 bg-[#141D3D] px-3 py-1.5 text-xs font-medium text-[#35DDF5] hover:bg-[#19244B] cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Trigger Forward Pass</span>
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232D58] bg-[#080B18] px-3 py-1.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 cursor-pointer"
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
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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
