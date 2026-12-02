import {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const NER_STATES = [
  {name: 'Arunachal Pradesh', terrainNote: 'Steep Eastern Himalayan valleys & high relief gradients'},
  {name: 'Assam', terrainNote: 'Brahmaputra foothills & Barak basin slopes'},
  {name: 'Manipur', terrainNote: 'Purvanchal ridges & folded hill highway corridors'},
  {name: 'Meghalaya', terrainNote: 'Shillong plateau escarpments & high monsoon runoff slopes'},
  {name: 'Mizoram', terrainNote: 'Unconsolidated sedimentary hill slopes'},
  {name: 'Nagaland', terrainNote: 'Naga Hills fractured shale & slope-cut corridors'},
  {name: 'Sikkim', terrainNote: 'High-altitude Teesta catchment & steep gneissic terrain'},
  {name: 'Tripura', terrainNote: 'Low-to-moderate hillocks & incised valley margins'},
];

const MODEL_METRICS = [
  {model: 'Logistic Regression', rocAuc: 0.822, prAuc: 0.27, recall: 0.798},
  {model: 'Random Forest', rocAuc: 0.852, prAuc: 0.288, recall: 0.048},
  {model: 'XGBoost (Selected)', rocAuc: 0.86, prAuc: 0.315, recall: 0.854},
];

export function LandslideVisualizer() {
  const [selectedState, setSelectedState] = useState('Sikkim');
  const [slopeDeg, setSlopeDeg] = useState(32);
  const [elevationM, setElevationM] = useState(1450);

  const stateInfo = NER_STATES.find((s) => s.name === selectedState) ?? NER_STATES[0];

  // Illustrative terrain-factor index demonstrating SRTM slope + elevation input sensitivity
  const terrainSensitivity = useMemo(() => {
    const slopeFactor = Math.min(1, Math.max(0.05, slopeDeg / 55));
    const reliefFactor = Math.min(1, Math.max(0.1, elevationM / 3200));
    const score = Math.round((slopeFactor * 0.72 + reliefFactor * 0.28) * 100);
    const band = score >= 65 ? 'High Terrain Slope Index' : score >= 40 ? 'Moderate Terrain Index' : 'Lower Slope Index';
    return {score, band};
  }, [slopeDeg, elevationM]);

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            SIH26001 · AI + GIS Geospatial Pipeline
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            Northeast India Landslide Susceptibility Monitor (8 States)
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#929AB5]">
          33,009 ML rows · 11,003 pos (GSI + GLC) · 22,006 neg
        </span>
      </div>

      {/* 8-State Selector & SRTM Terrain Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <div className="font-mono text-xs text-[#35DDF5]">
            01 · Northeast Region (NER) Spatial Scope
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NER_STATES.map((st) => (
              <button
                key={st.name}
                type="button"
                onClick={() => setSelectedState(st.name)}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  selectedState === st.name
                    ? 'border-[#35DDF5] bg-[#162044] text-[#F1F2FF]'
                    : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[#1A2142] bg-[#080B18] p-3.5 text-xs text-[#929AB5]">
            <span className="font-semibold text-[#F1F2FF]">{stateInfo.name}: </span>
            {stateInfo.terrainNote}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-lg border border-[#1A2142] bg-[#080B18] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[#725BFF]">
              02 · SRTM DEM Terrain Input Simulator (Illustrative)
            </span>
            <span className="font-mono text-[11px] text-[#929AB5]">FastAPI /predict</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="lg-slope" className="text-[#929AB5]">
                  Terrain Slope Derivative
                </label>
                <span className="font-mono text-[#F1F2FF] tabular-nums">{slopeDeg}°</span>
              </div>
              <input
                id="lg-slope"
                type="range"
                min={2}
                max={60}
                value={slopeDeg}
                onChange={(e) => setSlopeDeg(Number(e.target.value))}
                className="w-full accent-[#35DDF5] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="lg-elev" className="text-[#929AB5]">
                  SRTM Elevation
                </label>
                <span className="font-mono text-[#F1F2FF] tabular-nums">{elevationM} m</span>
              </div>
              <input
                id="lg-elev"
                type="range"
                min={50}
                max={4200}
                step={50}
                value={elevationM}
                onChange={(e) => setElevationM(Number(e.target.value))}
                className="w-full accent-[#725BFF] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#1A2142] pt-3">
            <div>
              <div className="text-xs text-[#929AB5]">Schematic Terrain Stress</div>
              <div className="text-sm font-semibold text-[#F1F2FF]">{terrainSensitivity.band}</div>
            </div>
            <div className="font-mono text-2xl font-bold text-[#35DDF5] tabular-nums">
              {terrainSensitivity.score}%
            </div>
          </div>
          <p className="text-[11px] text-[#929AB5]">
            Note: Actual repository evaluation uses terrain-only SRTM DEM features (~21% regional tile coverage); rainfall raster module is wired as a placeholder (0/33,009 populated).
          </p>
        </div>
      </div>

      {/* Verified Model Comparison from model_comparison.csv */}
      <div className="border-t border-[#1A2142] pt-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h4 className="font-display text-sm font-semibold text-[#F1F2FF]">
            Verified Model Comparison (model_comparison.csv)
          </h4>
          <span className="font-mono text-[11px] text-[#929AB5]">
            XGBoost selected by PR-AUC (0.315) &amp; ROC-AUC (0.860) · Recall 0.854
          </span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MODEL_METRICS}>
              <CartesianGrid stroke="#1A2142" strokeDasharray="3 3" />
              <XAxis dataKey="model" stroke="#929AB5" fontSize={11} tickLine={false} />
              <YAxis stroke="#929AB5" fontSize={11} domain={[0, 1]} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#080B18',
                  border: '1px solid #283260',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F1F2FF',
                }}
              />
              <Legend wrapperStyle={{fontSize: '11px'}} />
              <Bar dataKey="rocAuc" name="ROC-AUC" fill="#35DDF5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="prAuc" name="PR-AUC (Primary)" fill="#725BFF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="recall" name="Recall" fill="#929AB5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
