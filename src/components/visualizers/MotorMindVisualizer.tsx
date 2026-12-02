import {useEffect, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {useReducedMotionPreference} from '../../utils/webgl';

type FrequencyBand = 'combined' | 'mu' | 'beta';
type ImageryClass = 'left' | 'right';

const PIPELINE_STEPS = [
  {id: '01', title: 'EDF Integrity Audit', detail: '201 valid EDFs · 9 corrupt excluded · 69 subjects'},
  {id: '02', title: '160 Hz Standardization', detail: 'PhysioNet EEGMMIDB motor runs (T1 Left / T2 Right)'},
  {id: '03', title: '8–30 Hz Bandpass', detail: 'Isolates Mu (8–13 Hz) & Beta (13–30 Hz) SMR rhythms'},
  {id: '04', title: '4s Epoch Extraction', detail: '640 samples/trial · (3013, 64, 640) & (C3, Cz, C4)'},
  {id: '05', title: 'CSP / FBCSP & EEGNet', detail: '69-fold LOSO cross-subject vs random split audit'},
];

const BENCHMARK_DATA = [
  {model: 'Majority Ref.', accuracy: 50.61},
  {model: 'EEGNet (Split)', accuracy: 53.76},
  {model: 'FBCSP Base', accuracy: 59.54},
  {model: 'CSP-LDA LOSO', accuracy: 59.61},
  {model: 'FBCSP Beta', accuracy: 59.94},
  {model: 'CSP-LDA Rand', accuracy: 61.19},
];

export function MotorMindVisualizer() {
  const reducedMotion = useReducedMotionPreference();
  const [band, setBand] = useState<FrequencyBand>('combined');
  const [imagery, setImagery] = useState<ImageryClass>('left');
  const [playing, setPlaying] = useState(!reducedMotion);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const renderWaveforms = () => {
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

      // Subtle reference grid
      ctx.strokeStyle = 'rgba(146, 154, 181, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const channels = [
        {label: 'C3 (Left Sensorimotor)', yFrac: 0.24, color: '#35DDF5', erdAttenuation: imagery === 'right' ? 0.45 : 1.0},
        {label: 'Cz (Central Vertex)', yFrac: 0.52, color: '#929AB5', erdAttenuation: 0.78},
        {label: 'C4 (Right Sensorimotor)', yFrac: 0.79, color: '#725BFF', erdAttenuation: imagery === 'left' ? 0.45 : 1.0},
      ];

      channels.forEach((ch, idx) => {
        const baselineY = height * ch.yFrac;

        // Baseline trace
        ctx.strokeStyle = 'rgba(146, 154, 181, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, baselineY);
        ctx.lineTo(width, baselineY);
        ctx.stroke();

        // Channel label
        ctx.fillStyle = '#929AB5';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(ch.label, 12, baselineY - 18);

        // Waveform curve (illustrative spectral synthesis for Mu / Beta / Combined)
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 1.75;
        ctx.beginPath();

        const points = Math.max(120, Math.floor(width / 2));
        for (let i = 0; i <= points; i++) {
          const x = (i / points) * width;
          const t = (i / points) * 4.0 + phase; // 4-second epoch

          const muWave = Math.sin(t * 10.5 * Math.PI * 0.4 + idx * 1.1) * 10.5;
          const betaWave =
            Math.sin(t * 21.0 * Math.PI * 0.4 + idx * 2.3) * 6.5 +
            Math.cos(t * 16.5 * Math.PI * 0.4) * 3.0;

          let amp = 0;
          if (band === 'mu') {
            amp = muWave;
          } else if (band === 'beta') {
            amp = betaWave * 1.35;
          } else {
            amp = muWave * 0.72 + betaWave * 0.85;
          }

          // Simulate contralateral event-related desynchronization (ERD) in middle of 4s window
          const normalizedPos = i / points;
          const erdEnvelope =
            normalizedPos > 0.22 && normalizedPos < 0.82
              ? 1 - (1 - ch.erdAttenuation) * Math.sin(((normalizedPos - 0.22) / 0.6) * Math.PI)
              : 1;

          const y = baselineY + amp * erdEnvelope;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      ctx.restore();

      if (playing) {
        phase += 0.018;
        rafId = requestAnimationFrame(renderWaveforms);
      }
    };

    renderWaveforms();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [band, imagery, playing]);

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            Interactive EEG-BCI Signal &amp; LOSO Architecture
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            MotorMind Signal Pipeline (160 Hz · 8–30 Hz Bandpass)
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#929AB5]">
          Illustrative waveform schematic · Verified repository metrics below
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Frequency band selection"
            className="flex items-center gap-1 rounded-lg border border-[#1E2547] bg-[#080B18] p-1"
          >
            {[
              {id: 'combined', label: 'Combined (8–30 Hz)'},
              {id: 'mu', label: 'Mu Band (8–13 Hz)'},
              {id: 'beta', label: 'Beta Band (13–30 Hz)'},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBand(item.id as FrequencyBand)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  band === item.id
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Motor imagery condition"
            className="flex items-center gap-1 rounded-lg border border-[#1E2547] bg-[#080B18] p-1"
          >
            <button
              type="button"
              onClick={() => setImagery('left')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                imagery === 'left'
                  ? 'bg-[#172047] text-[#35DDF5]'
                  : 'text-[#929AB5] hover:text-[#F1F2FF]'
              }`}
            >
              T1: Left Hand Imagery
            </button>
            <button
              type="button"
              onClick={() => setImagery('right')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                imagery === 'right'
                  ? 'bg-[#172047] text-[#35DDF5]'
                  : 'text-[#929AB5] hover:text-[#F1F2FF]'
              }`}
            >
              T2: Right Hand Imagery
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#232D58] bg-[#080B18] px-3 py-1.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 cursor-pointer"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{playing ? 'Pause Stream' : 'Animate Stream'}</span>
        </button>
      </div>

      {/* Waveform Display */}
      <div className="space-y-2">
        <div className="h-56 w-full overflow-hidden rounded-lg border border-[#1E2547] bg-[#080B18]">
          <canvas ref={canvasRef} className="h-full w-full block" />
        </div>
        <p className="text-xs text-[#929AB5]">
          {imagery === 'left'
            ? 'Left-hand motor imagery (T1) classically induces contralateral power attenuation (ERD) over right sensorimotor cortex (C4).'
            : 'Right-hand motor imagery (T2) classically induces contralateral power attenuation (ERD) over left sensorimotor cortex (C3).'}
        </p>
      </div>

      {/* 5-Stage MNE Pipeline */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {PIPELINE_STEPS.map((step) => (
          <div
            key={step.id}
            className="rounded-lg border border-[#1A2142] bg-[#080B18] p-3 space-y-1"
          >
            <div className="font-mono text-[10px] text-[#35DDF5]">{step.id}</div>
            <div className="text-xs font-semibold text-[#F1F2FF]">{step.title}</div>
            <div className="text-[11px] text-[#929AB5] leading-snug">{step.detail}</div>
          </div>
        ))}
      </div>

      {/* Verified Repository Benchmark Chart */}
      <div className="border-t border-[#1A2142] pt-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h4 className="font-display text-sm font-semibold text-[#F1F2FF]">
            Verified Cross-Subject LOSO vs. Random-Split Accuracy (%)
          </h4>
          <span className="font-mono text-[11px] text-[#929AB5]">
            3,013 consolidated trials · Offline research prototype (not clinically validated)
          </span>
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={BENCHMARK_DATA}>
              <CartesianGrid stroke="#1A2142" strokeDasharray="3 3" />
              <XAxis dataKey="model" stroke="#929AB5" fontSize={10} tickLine={false} />
              <YAxis stroke="#929AB5" fontSize={10} tickLine={false} domain={[40, 70]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#080B18',
                  border: '1px solid #283260',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F1F2FF',
                }}
              />
              <Bar dataKey="accuracy" name="Accuracy (%)" fill="#35DDF5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
