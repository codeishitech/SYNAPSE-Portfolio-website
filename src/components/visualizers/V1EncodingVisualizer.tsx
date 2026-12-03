import {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type PoolingMode = 'rf-cropped' | 'global';

const STIMULUS_PATCHES = [
  {id: 'edge-gabor', label: 'High-Contrast Edge Stimulus', rfRow: 3, rfCol: 4, evRf: 0.184, evGlobal: 0.071},
  {id: 'foliage-texture', label: 'Natural Foliage Texture', rfRow: 4, rfCol: 3, evRf: 0.168, evGlobal: 0.068},
  {id: 'contour-curve', label: 'Oriented Contour Boundary', rfRow: 2, rfCol: 3, evRf: 0.159, evGlobal: 0.064},
];

const EV_COMPARISON = [
  {method: 'Global Avg Pool (26 units)', explainedVariance: 0.068},
  {method: 'RF-Cropped Pool (26 units)', explainedVariance: 0.168},
];

export function V1EncodingVisualizer() {
  const [poolingMode, setPoolingMode] = useState<PoolingMode>('rf-cropped');
  const [stimulusIdx, setStimulusIdx] = useState(1);

  const activeStimulus = STIMULUS_PATCHES[stimulusIdx];

  // Deterministic 8x8 schematic representation of the 28x28 VGG-16 Layer 16 feature map
  const featureGrid = useMemo(() => {
    const cells: {row: number; col: number; intensity: number; inRf: boolean}[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const dist = Math.hypot(r - activeStimulus.rfRow, c - activeStimulus.rfCol);
        const inRf = dist <= 1.5;
        const base =
          Math.abs(Math.sin((r + 1) * (stimulusIdx + 1.4) + c * 0.9)) * 0.45 +
          (inRf ? 0.5 : 0.12);
        cells.push({
          row: r,
          col: c,
          intensity: Math.min(1, base),
          inRf,
        });
      }
    }
    return cells;
  }, [activeStimulus, stimulusIdx]);

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            Computational Neuroscience · Forward Encoding Simulator
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            V1 Receptive-Field Selection vs. Global Pooling
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#929AB5]">
          CRCNS pvc-8 Session 01 · 26 INDCENT Units · 540 Images
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pooling strategy"
          className="flex items-center gap-1 rounded-lg border border-[#1E2547] bg-[#080B18] p-1"
        >
          <button
            type="button"
            onClick={() => setPoolingMode('rf-cropped')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              poolingMode === 'rf-cropped'
                ? 'bg-[#725BFF] text-[#F1F2FF]'
                : 'text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            RF-Cropped Pooling (0.168 EV)
          </button>
          <button
            type="button"
            onClick={() => setPoolingMode('global')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              poolingMode === 'global'
                ? 'bg-[#172047] text-[#35DDF5]'
                : 'text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            Global Average Pooling (0.068 EV)
          </button>
        </div>

        <div
          role="group"
          aria-label="Natural image stimulus schematic"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STIMULUS_PATCHES.map((patch, idx) => (
            <button
              key={patch.id}
              type="button"
              onClick={() => setStimulusIdx(idx)}
              className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                stimulusIdx === idx
                  ? 'border-[#35DDF5]/70 bg-[#141C3A] text-[#F1F2FF]'
                  : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
              }`}
            >
              {patch.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Encoding Flow */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
        {/* Step 1: Natural Stimulus + RF Extent */}
        <div className="lg:col-span-4 rounded-lg border border-[#1A2142] bg-[#080B18] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[#35DDF5]">01 · Stimulus (224×224)</span>
            <span className="font-mono text-[11px] text-[#929AB5]">120° × 95° FOV</span>
          </div>
          <div className="relative mx-auto aspect-square max-w-[180px] rounded-md border border-[#242E5C] bg-[#0E132B] overflow-hidden">
            {/* Procedural visual pattern representing grayscale natural stimulus */}
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <defs>
                <pattern id="gabor-grid" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform={`rotate(${stimulusIdx * 35 + 22})`}>
                  <line x1="0" y1="6" x2="12" y2="6" stroke="rgba(241,242,255,0.22)" strokeWidth="2.4" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#gabor-grid)" />
              <circle
                cx={(activeStimulus.rfCol / 7) * 76 + 12}
                cy={(activeStimulus.rfRow / 7) * 76 + 12}
                r="18"
                fill="rgba(53, 221, 245, 0.14)"
                stroke="#35DDF5"
                strokeWidth="1.5"
                strokeDasharray="3 2"
                className="transition-all duration-500 ease-out"
              />
            </svg>
          </div>
          <p className="text-[11px] text-[#929AB5] text-center">
            Dashed cyan circle marks unit receptive field center (μx, μy, σx, σy).
          </p>
        </div>

        {/* Step 2: VGG-16 Layer 16 Feature Grid */}
        <div className="lg:col-span-4 rounded-lg border border-[#1A2142] bg-[#080B18] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[#725BFF]">02 · VGG-16 L16 [256×28×28]</span>
            <span className="font-mono text-[11px] text-[#929AB5]">4.29°/cell</span>
          </div>
          <div className="mx-auto grid max-w-[180px] grid-cols-8 gap-1">
            {featureGrid.map((cell) => {
              const active = poolingMode === 'global' || cell.inRf;
              const bgOpacity = active ? 0.25 + cell.intensity * 0.72 : 0.08;
              return (
                <div
                  key={`${cell.row}-${cell.col}`}
                  className={`aspect-square rounded-[2px] border transition-all duration-300 ${
                    cell.inRf
                      ? 'border-[#35DDF5] scale-[1.03]'
                      : active
                        ? 'border-[#725BFF]/40'
                        : 'border-[#19203E] opacity-65'
                  }`}
                  style={{
                    transitionDelay: `${(cell.row + cell.col) * 14}ms`,
                    backgroundColor: cell.inRf
                      ? `rgba(53, 221, 245, ${bgOpacity})`
                      : `rgba(114, 91, 255, ${bgOpacity})`,
                  }}
                />
              );
            })}
          </div>
          <p className="text-[11px] text-[#929AB5] text-center">
            {poolingMode === 'rf-cropped'
              ? 'Masking restricts pooling to aligned RF feature cells (eliminating background noise).'
              : 'Global average pooling blends non-RF background textures into the 256-dim vector.'}
          </p>
        </div>

        {/* Step 3: RidgeCV Firing Rate Prediction */}
        <div className="lg:col-span-4 rounded-lg border border-[#1A2142] bg-[#080B18] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[#35DDF5]">03 · RidgeCV Readout</span>
            <span className="font-mono text-[11px] text-[#929AB5]">24/26 Improved</span>
          </div>
          <div className="space-y-3 py-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#929AB5]">Mode Explained Variance</span>
                <span className="font-mono font-semibold text-[#35DDF5] tabular-nums">
                  {poolingMode === 'rf-cropped' ? activeStimulus.evRf.toFixed(3) : activeStimulus.evGlobal.toFixed(3)}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#151A35] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#725BFF] to-[#35DDF5] transition-all duration-300"
                  style={{
                    width: `${
                      ((poolingMode === 'rf-cropped' ? activeStimulus.evRf : activeStimulus.evGlobal) /
                        0.22) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
            <div className="rounded border border-[#1A2142] bg-[#0D1226] p-3 text-xs text-[#929AB5] space-y-1">
              <div className="font-medium text-[#F1F2FF]">Electrode Correlation Audit</div>
              <p className="text-[11px]">
                Identified 11 duplicate RF_SPATIAL positions across 26 Utah array units; controlled in interpretation. Unpublished study.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Mean EV Comparison Chart */}
      <div className="border-t border-[#1A2142] pt-5 grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
        <div className="md:col-span-5 space-y-2">
          <h4 className="font-display text-sm font-semibold text-[#F1F2FF]">
            Verified Session 01 Benchmark (26 V1 Units)
          </h4>
          <p className="text-xs text-[#929AB5] leading-relaxed">
            Restricting VGG-16 Layer 16 pooling to each neuron&apos;s spatial receptive field increased mean held-out explained variance from{' '}
            <span className="font-mono text-[#F1F2FF]">0.068</span> to{' '}
            <span className="font-mono text-[#35DDF5]">0.168</span> (~2.5×), improving 24 of 26 units.
          </p>
        </div>
        <div className="md:col-span-7 h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={EV_COMPARISON} layout="vertical" margin={{left: 20, right: 20}}>
              <CartesianGrid stroke="#1A2142" strokeDasharray="3 3" />
              <XAxis type="number" stroke="#929AB5" fontSize={11} domain={[0, 0.2]} />
              <YAxis type="category" dataKey="method" stroke="#929AB5" fontSize={11} width={160} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#080B18',
                  border: '1px solid #283260',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F1F2FF',
                }}
              />
              <Bar dataKey="explainedVariance" name="Mean Explained Variance" fill="#725BFF" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
