import {useState} from 'react';
import {Barcode, ScanText} from 'lucide-react';

interface SampleItem {
  id: string;
  name: string;
  barcode: string;
  source: string;
  status: 'Healthy' | 'Moderate' | 'Risky';
  riskIntensity: number;
  additives: {code: string; name: string; role: string; level: string}[];
  summary: string;
}

const SAMPLES: SampleItem[] = [
  {
    id: 'noodles',
    name: 'Spiced Instant Masala Noodles',
    barcode: '8901058851298',
    source: 'Local Product Cache / Open Food Facts',
    status: 'Risky',
    riskIntensity: 74,
    additives: [
      {code: 'INS 621', name: 'Monosodium Glutamate', role: 'Flavor Enhancer', level: 'Moderate'},
      {code: 'INS 635', name: 'Disodium Ribonucleotides', role: 'Flavor Enhancer', level: 'Moderate'},
      {code: 'INS 500(ii)', name: 'Sodium Bicarbonate', role: 'Raising Agent', level: 'Low'},
      {code: 'Refined Palm Oil', name: 'High Saturated Fat Matrix', role: 'Base Oil', level: 'Elevated'},
    ],
    summary: 'Ultra-processed refined wheat base with multiple flavor enhancers and elevated sodium/saturated fat.',
  },
  {
    id: 'beverage',
    name: 'Carbonated Cola Beverage',
    barcode: '8901764012204',
    source: 'Label OCR + Gemini Structured Schema',
    status: 'Risky',
    riskIntensity: 82,
    additives: [
      {code: 'INS 150d', name: 'Sulphite Ammonia Caramel', role: 'Artificial Color', level: 'Elevated'},
      {code: 'INS 338', name: 'Phosphoric Acid', role: 'Acidity Regulator', level: 'Moderate'},
      {code: 'INS 950 / 955', name: 'Acesulfame K / Sucralose Blend', role: 'Sweetener', level: 'Moderate'},
    ],
    summary: 'Added caramel coloring, phosphoric acidifier, and concentrated sweetener profile flagged for frequent intake caution.',
  },
  {
    id: 'oats',
    name: 'Wholegrain Rolled Oats',
    barcode: '8904063200145',
    source: 'Barcode Lookup + Additive Check',
    status: 'Healthy',
    riskIntensity: 12,
    additives: [
      {code: '100% Oats', name: 'Wholegrain Beta-Glucan Fiber', role: 'Whole Ingredient', level: 'Minimally Processed'},
    ],
    summary: 'Single-ingredient minimally processed grain without synthetic preservatives, colors, or INS stabilizers.',
  },
];

export function PureScanVisualizer() {
  const [mode, setMode] = useState<'barcode' | 'ocr'>('barcode');
  const [selectedId, setSelectedId] = useState<string>('noodles');

  const item = SAMPLES.find((s) => s.id === selectedId) ?? SAMPLES[0];

  const statusColor =
    item.status === 'Healthy'
      ? 'text-emerald-400'
      : item.status === 'Moderate'
        ? 'text-amber-300'
        : 'text-rose-400';

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            Interactive PureScan Ingredient Intelligence Flow
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            Barcode / Label OCR → INS Decoder → Dual Risk Scoring
          </h3>
        </div>
        <div
          role="group"
          aria-label="Input mode"
          className="flex items-center gap-1 rounded-lg border border-[#1E2547] bg-[#080B18] p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setMode('barcode')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'barcode'
                ? 'bg-[#725BFF] text-[#F1F2FF]'
                : 'text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            <Barcode className="h-3.5 w-3.5" />
            <span>Barcode Lookup</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('ocr')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'ocr'
                ? 'bg-[#725BFF] text-[#F1F2FF]'
                : 'text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            <ScanText className="h-3.5 w-3.5" />
            <span>Gemini Label OCR</span>
          </button>
        </div>
      </div>

      {/* Product Selector */}
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => setSelectedId(sample.id)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              selectedId === sample.id
                ? 'border-[#35DDF5]/70 bg-[#141C3A] text-[#F1F2FF]'
                : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            {sample.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Dual Score Output Card */}
        <div className="lg:col-span-5 rounded-lg border border-[#1A2142] bg-[#080B18] p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#929AB5]">
            <span>{mode === 'barcode' ? `EAN: ${item.barcode}` : 'OCR Schema Parse'}</span>
            <span>{item.source}</span>
          </div>

          <div>
            <div className="text-xs text-[#929AB5]">Categorical Risk Status</div>
            <div className={`mt-1 font-display text-2xl font-bold ${statusColor}`}>
              {item.status}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#929AB5]">Risk Intensity Meter</span>
              <span className="font-mono font-semibold text-[#F1F2FF] tabular-nums">
                {item.riskIntensity} / 100
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#151A35] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#35DDF5] via-[#725BFF] to-rose-400 transition-all duration-300"
                style={{width: `${item.riskIntensity}%`}}
              />
            </div>
          </div>

          <p className="text-xs text-[#929AB5] leading-relaxed">{item.summary}</p>
        </div>

        {/* Decoded INS / E-Code Breakdown */}
        <div className="lg:col-span-7 rounded-lg border border-[#1A2142] bg-[#080B18] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-semibold text-[#F1F2FF]">
              Decoded Additives &amp; INS / E-Codes
            </h4>
            <span className="font-mono text-[11px] text-[#35DDF5]">
              Structured JSON Analysis
            </span>
          </div>

          <div className="divide-y divide-[#171E3B]">
            {item.additives.map((add) => (
              <div
                key={add.code}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
                <div>
                  <span className="font-mono text-[#35DDF5]">{add.code}</span>
                  <span className="mx-2 text-[#929AB5]">·</span>
                  <span className="font-medium text-[#F1F2FF]">{add.name}</span>
                </div>
                <div className="font-mono text-[11px] text-[#929AB5]">
                  {add.role} · {add.level}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
