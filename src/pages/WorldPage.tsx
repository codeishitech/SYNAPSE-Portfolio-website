import {lazy, Suspense, useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import {WORLD_MAP, WORLDS} from '../data/worlds';
import {PROJECTS} from '../data/projects';
import {ProjectCard} from '../components/ProjectCard';
import type {WorldId} from '../types/portfolio';
import {detectWebGLCapabilities, useReducedMotionPreference} from '../utils/webgl';
import {useScrollChoreography} from '../utils/useScrollChoreography';

const WorldShowcaseCanvas = lazy(() =>
  import('../three/WorldShowcaseCanvas').then((m) => ({default: m.WorldShowcaseCanvas})),
);

interface WorldPageProps {
  worldId: WorldId;
}

export function WorldPage({worldId}: WorldPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const world = WORLD_MAP[worldId];
  const worldProjects = PROJECTS.filter((p) => p.worldId === worldId);
  const otherWorlds = WORLDS.filter((w) => w.id !== worldId);

  const {available: webglAvailable, isSoftwareGl} = detectWebGLCapabilities();
  const reducedMotion = useReducedMotionPreference();

  useScrollChoreography(containerRef, [worldId]);

  if (!world) return null;

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-16">
      {/* World Hero Split */}
      <section className="border-b border-[#1D2445] bg-[#090D1D]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              to="/universe"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#929AB5] hover:text-[#35DDF5] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Research Universe</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p
                className="font-mono text-xs uppercase tracking-[0.16em]"
                style={{color: world.accentHex}}
              >
                {world.discipline}
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#F1F2FF] text-balance">
                {world.name}
              </h1>
              <p className="mt-2 text-lg font-medium text-[#35DDF5]">{world.subtitle}</p>
              <p className="mt-4 text-base text-[#929AB5] leading-relaxed">
                {world.shortDescription}
              </p>
              <p className="mt-3 text-sm text-[#929AB5] leading-relaxed">
                {world.environmentOverview}
              </p>

              {/* Instrument Telemetry Strip */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#1E2547] pt-6">
                {world.instrumentSpecs.map((spec) => (
                  <div key={spec.label}>
                    <div className="font-mono text-sm font-semibold text-[#F1F2FF]">
                      {spec.value}
                    </div>
                    <div className="text-xs text-[#929AB5]">{spec.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[320px] sm:min-h-[400px] rounded-xl border border-[#1E2547] bg-[#080B18] overflow-hidden relative">
              {webglAvailable && !reducedMotion ? (
                <Suspense
                  fallback={
                    <div className="h-full w-full synapse-grid-bg flex flex-col items-center justify-center gap-3 text-xs text-[#929AB5]">
                      <div className="h-5 w-5 rounded-full border-2 border-[#35DDF5]/30 border-t-[#35DDF5] animate-spin" />
                      <span className="font-mono text-[11px] tracking-wider">
                        Initializing Neural Manifold...
                      </span>
                    </div>
                  }
                >
                  <WorldShowcaseCanvas world={world} isSoftwareGl={isSoftwareGl} />
                </Suspense>
              ) : (
                <div className="h-full w-full synapse-grid-bg flex flex-col items-center justify-center p-6">
                  <svg
                    viewBox="0 0 260 160"
                    className="w-60 h-36"
                    aria-hidden="true"
                  >
                    <g stroke="#2B396E" strokeWidth="1.2" fill="none">
                      <path d="M35 110 Q90 60 130 80 T225 45" />
                      <path d="M40 48 Q95 95 130 80 T218 118" />
                      <path d="M75 26 Q115 65 130 80 T182 136" />
                      <path d="M58 134 Q102 92 130 80 T202 28" />
                    </g>
                    <circle cx="130" cy="80" r="8" fill="#F1F2FF" opacity="0.9" />
                    <circle cx="35" cy="110" r="3.5" fill={world.accentHex} />
                    <circle cx="40" cy="48" r="3.5" fill="#725BFF" />
                    <circle cx="75" cy="26" r="3" fill={world.accentHex} />
                    <circle cx="58" cy="134" r="3" fill="#929AB5" />
                    <circle cx="225" cy="45" r="4" fill={world.accentHex} />
                    <circle cx="218" cy="118" r="3.5" fill="#725BFF" />
                    <circle cx="182" cy="136" r="3" fill={world.accentHex} />
                    <circle cx="202" cy="28" r="3.5" fill="#F1F2FF" />
                  </svg>
                  <span className="mt-2 font-mono text-xs tracking-widest text-[#F1F2FF]">
                    {world.name}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute bottom-3 right-3 rounded bg-[#080B18]/85 px-2.5 py-1 font-mono text-[10px] text-[#929AB5] border border-[#1E2547]">
                Drag to inspect neural manifold
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Domains & Open Questions */}
      <section className="reveal-section border-b border-[#1D2445] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Focus Areas &amp; Capabilities
            </h2>
            <ul className="reveal-stagger-group mt-5 space-y-3">
              {world.keyDomains.map((domain, idx) => (
                <li
                  key={domain}
                  className="reveal-stagger-item flex items-baseline gap-3 border-b border-[#181F3D] pb-3 text-sm text-[#F1F2FF]"
                >
                  <span className="font-mono text-xs text-[#35DDF5]">
                    0{idx + 1}
                  </span>
                  <span>{domain}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Core Research Questions
            </h2>
            <div className="reveal-stagger-group mt-5 space-y-4">
              {world.researchQuestions.map((question, idx) => (
                <div
                  key={question}
                  className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 transition-colors hover:border-[#2C376B]"
                >
                  <div className="font-mono text-xs text-[#725BFF] mb-1.5">
                    Inquiry {String(idx + 1).padStart(2, '0')}
                  </div>
                  <p className="text-sm sm:text-base text-[#F1F2FF] leading-relaxed">
                    {question}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* World Case Studies */}
      <section className="reveal-section py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Engineering &amp; Research Output
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#F1F2FF]">
                Projects in {world.name}
              </h2>
            </div>
            <span className="font-mono text-xs text-[#929AB5] tabular-nums">
              {worldProjects.length} Case Studies
            </span>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
            {worldProjects.map((project) => (
              <div key={project.id} className="reveal-stagger-item">
                <ProjectCard project={project} />
              </div>
            ))}
          </div>

          {/* Explore Other Worlds */}
          <div className="mt-16 border-t border-[#1D2445] pt-12">
            <h3 className="font-display text-lg font-semibold text-[#F1F2FF] mb-5">
              Continue Exploring SYNAPSE
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {otherWorlds.map((w) => (
                <Link
                  key={w.id}
                  to={w.route}
                  className="group rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 hover:border-[#35DDF5]/60 transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-display text-sm font-semibold text-[#F1F2FF] group-hover:text-[#35DDF5]">
                      {w.name}
                    </div>
                    <div className="text-xs text-[#929AB5] mt-0.5">{w.subtitle}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#929AB5] group-hover:text-[#35DDF5] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
