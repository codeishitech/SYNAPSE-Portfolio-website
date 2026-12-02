import {useState} from 'react';

interface Scenario {
  id: string;
  label: string;
  query: string;
  hardFilters: string[];
  winner: {name: string; score: number; strengths: string; tradeoff: string};
  rejected: {name: string; reason: string};
}

const SCENARIOS: Scenario[] = [
  {
    id: 'travel-anc',
    label: 'Long-Haul Commute & ANC',
    query: 'Wireless over-ear headphones under ₹8,000 with strong ANC and at least 35h battery.',
    hardFilters: ['Price <= ₹8,000', 'Battery >= 35 hrs', 'ANC = Required'],
    winner: {
      name: 'Candidate A — Hybrid ANC Studio Over-Ear',
      score: 88,
      strengths: '45h battery, hybrid -38 dB ANC, dual-device multipoint within ₹7,499 cap.',
      tradeoff: 'Slightly higher weight (265g) and standard SBC/AAC latency (~140 ms).',
    },
    rejected: {
      name: 'Candidate B — Pro Gaming Low-Latency Headset',
      reason: 'Filtered out: active noise cancellation absent and battery rated at 26 hrs (< 35h constraint).',
    },
  },
  {
    id: 'gaming-latency',
    label: 'Competitive Low-Latency',
    query: 'Low-latency headset prioritizing mic clarity and FPS directional audio under ₹5,000.',
    hardFilters: ['Price <= ₹5,000', 'Low-Latency Mode = True'],
    winner: {
      name: 'Candidate C — Dual-Mode 2.4GHz Wireless',
      score: 84,
      strengths: 'Sub-30ms dongle mode, ENC boom mic, ₹4,699 fits strict cap.',
      tradeoff: 'No passive/active ANC; bulkier detachable boom arm for outdoor commutes.',
    },
    rejected: {
      name: 'Candidate D — Flagship Audiophile Open-Back',
      reason: 'Rejected: exceeds ₹5,000 hard budget cap and lacks wireless low-latency dongle.',
    },
  },
  {
    id: 'budget-student',
    label: 'Budget Daily Study',
    query: 'Comfortable study headphones under ₹2,500 with balanced vocals and USB-C charging.',
    hardFilters: ['Price <= ₹2,500', 'USB-C = True'],
    winner: {
      name: 'Candidate E — Lightweight USB-C Over-Ear',
      score: 81,
      strengths: '195g clamping comfort, clear vocal midrange, 40h playback at ₹2,199.',
      tradeoff: 'Plastic hinge construction and passive isolation only.',
    },
    rejected: {
      name: 'Candidate A — Hybrid ANC Studio Over-Ear',
      reason: 'Disqualified on budget constraint (₹7,499 exceeds ₹2,500 limit).',
    },
  },
];

const PIPELINE_MODULES = [
  '1. preferences.py',
  '2. conversation.py',
  '3. preprocess.py',
  '4. ranker.py',
  '5. recommender.py',
  '6. explainer.py',
  '7. tradeoff.py',
  '8. llm.py / rule fallback',
];

export function ShoppingAgentVisualizer() {
  const [scenarioId, setScenarioId] = useState<string>('travel-anc');
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            8-Stage Explainable Decision Architecture
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            Preference Extraction → Constraint Filtering → Trade-Off Rationale
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#929AB5]">
          Deterministic scoring + Rule-based LLM fallback
        </span>
      </div>

      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => setScenarioId(sc.id)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              scenarioId === sc.id
                ? 'border-[#725BFF] bg-[#171E42] text-[#F1F2FF]'
                : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {/* 8-Stage Pipeline Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {PIPELINE_MODULES.map((mod) => (
          <div
            key={mod}
            className="rounded border border-[#1A2142] bg-[#080B18] px-2.5 py-2 font-mono text-[10px] text-[#929AB5]"
          >
            {mod}
          </div>
        ))}
      </div>

      {/* Interactive Trace */}
      <div className="space-y-4">
        <div className="rounded-lg border border-[#1A2142] bg-[#080B18] p-4 space-y-2">
          <div className="font-mono text-[11px] text-[#35DDF5]">User Query &amp; Parsed Hard Filters</div>
          <p className="text-sm text-[#F1F2FF]">&ldquo;{scenario.query}&rdquo;</p>
          <p className="font-mono text-xs text-[#929AB5]">
            Constraints: {scenario.hardFilters.join(' · ')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[#35DDF5]/40 bg-[#080B18] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase text-[#35DDF5]">Recommended Pick</span>
              <span className="font-mono text-sm font-semibold text-[#35DDF5] tabular-nums">
                Score {scenario.winner.score}/100
              </span>
            </div>
            <div className="text-sm font-semibold text-[#F1F2FF]">{scenario.winner.name}</div>
            <p className="text-xs text-[#929AB5]">
              <strong className="text-[#F1F2FF]">Why it wins:</strong> {scenario.winner.strengths}
            </p>
            <p className="text-xs text-[#929AB5]">
              <strong className="text-[#725BFF]">Accepted trade-off:</strong> {scenario.winner.tradeoff}
            </p>
          </div>

          <div className="rounded-lg border border-[#1E2547] bg-[#080B18] p-4 space-y-2">
            <div className="font-mono text-[11px] uppercase text-rose-400">Filtered / Rejected Candidate</div>
            <div className="text-sm font-semibold text-[#F1F2FF]">{scenario.rejected.name}</div>
            <p className="text-xs text-[#929AB5] leading-relaxed">{scenario.rejected.reason}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
