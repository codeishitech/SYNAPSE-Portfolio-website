import {useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, ArrowUpRight, Layers} from 'lucide-react';
import {WORLDS, WORLD_MAP} from '../data/worlds';
import {PROJECTS} from '../data/projects';
import {ProjectCard} from '../components/ProjectCard';
import {useScrollChoreography} from '../utils/useScrollChoreography';
import {useReducedMotionPreference} from '../utils/webgl';
import type {ProjectCategory, WorldId} from '../types/portfolio';

const CATEGORY_FILTERS: ('All' | ProjectCategory)[] = [
  'All',
  'Machine Learning',
  'Deep Learning',
  'Computer Vision',
  'Neuroscience',
  'BCI',
  'Applied AI',
  'Research',
];

export function UniversePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [activeWorldId, setActiveWorldId] = useState<WorldId>('neuroverse');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');

  useScrollChoreography(containerRef);

  const activeWorld = WORLD_MAP[activeWorldId] ?? WORLDS[0];
  const activeWorldProjects = useMemo(
    () => PROJECTS.filter((p) => p.worldId === activeWorld.id),
    [activeWorld.id],
  );

  const filteredIndexProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-16">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        {/* Research Universe Header */}
        <header className="border-b border-[#1E2547] pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
            SYNAPSE Research Universe
          </p>
          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F8F9FF] text-balance">
                Computational Neuroscience &amp; AI Research Domains
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#929AB5] max-w-3xl leading-relaxed">
                Structured index of SYNAPSE&apos;s four specialized research and engineering domains—connecting neural encoding studies, EEG brain-computer interfaces, computer vision pipelines, and applied AI systems.
              </p>
            </div>
            <div className="flex items-center gap-5 shrink-0 font-mono text-xs text-[#929AB5] border-t lg:border-t-0 border-[#1E2547] pt-4 lg:pt-0">
              <div>
                <div className="text-base font-semibold text-[#F1F2FF] tabular-nums">
                  {WORLDS.length}
                </div>
                <div>Domains</div>
              </div>
              <div className="h-7 w-[1px] bg-[#1E2547]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#F1F2FF] tabular-nums">
                  {PROJECTS.length}
                </div>
                <div>Case Studies</div>
              </div>
            </div>
          </div>
        </header>

        {/* Interactive Domain Observatory Workspace */}
        <section aria-label="Active Domain Inspector" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#35DDF5]">
                Domain Architecture Inspector
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#F1F2FF]">
                Select a Research Domain
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Research domains"
              className="flex flex-wrap items-center gap-2"
            >
              {WORLDS.map((world, idx) => {
                const selected = world.id === activeWorld.id;
                return (
                  <button
                    key={world.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveWorldId(world.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'border-[#35DDF5]/70 bg-[#151A35] text-[#F1F2FF]'
                        : 'border-[#1E2547] bg-[#0D1226] text-[#929AB5] hover:border-[#2C3563] hover:text-[#F1F2FF]'
                    }`}
                  >
                    <span className="font-mono text-[10px]" style={{color: world.accentHex}}>
                      0{idx + 1}
                    </span>
                    <span>{world.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeWorld.id}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
              className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 sm:p-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
            >
            {/* Left Column: Domain Narrative & Telemetry Specs */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className="font-mono text-xs uppercase tracking-[0.14em]"
                    style={{color: activeWorld.accentHex}}
                  >
                    {activeWorld.discipline}
                  </span>
                  <span className="font-mono text-xs text-[#929AB5]">
                    {activeWorldProjects.length} Linked Case Studies
                  </span>
                </div>

                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F1F2FF]">
                  {activeWorld.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#35DDF5]">{activeWorld.subtitle}</p>
                <p className="mt-4 text-sm sm:text-base text-[#929AB5] leading-relaxed">
                  {activeWorld.shortDescription}
                </p>
                <p className="mt-3 text-sm text-[#929AB5] leading-relaxed">
                  {activeWorld.environmentOverview}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#1C2344] pt-5">
                {activeWorld.instrumentSpecs.map((spec) => (
                  <div key={spec.label}>
                    <div className="font-mono text-xs sm:text-sm font-semibold text-[#F1F2FF]">
                      {spec.value}
                    </div>
                    <div className="text-[11px] text-[#929AB5] mt-0.5">{spec.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={activeWorld.route}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-5 py-2.5 text-xs font-medium text-[#F1F2FF] hover:bg-[#826DFF] transition-colors whitespace-nowrap"
                >
                  <span>Open {activeWorld.name} Lab</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/research"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2B3563] bg-[#151A35] px-4 py-2.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 transition-colors whitespace-nowrap"
                >
                  <Layers className="h-3.5 w-3.5 text-[#35DDF5]" />
                  <span>Research Notes</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Core Research Inquiries & Linked Case Studies */}
            <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-[#1C2344] lg:pl-8">
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#929AB5] mb-3">
                  Key Research Inquiries
                </h4>
                <ul className="space-y-2.5">
                  {activeWorld.researchQuestions.map((question, qIdx) => (
                    <li
                      key={question}
                      className="rounded-lg border border-[#1A2142] bg-[#080B18] p-3 text-xs text-[#F1F2FF] leading-relaxed"
                    >
                      <span className="font-mono text-[10px] text-[#725BFF] mr-2">
                        Q{qIdx + 1}.
                      </span>
                      {question}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#929AB5] mb-3">
                  Case Studies in {activeWorld.name}
                </h4>
                <div className="space-y-2">
                  {activeWorldProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      to={`/projects/${proj.slug}`}
                      className="group flex items-center justify-between gap-3 rounded-lg border border-[#1E2547] bg-[#101631] px-3.5 py-2.5 hover:border-[#35DDF5]/60 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#F1F2FF] group-hover:text-[#35DDF5] truncate">
                          {proj.shortTitle}
                        </div>
                        <div className="font-mono text-[10px] text-[#929AB5] truncate">
                          {proj.domain} · {proj.year}
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#929AB5] group-hover:text-[#35DDF5] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* All Four Domains Directory Grid */}
        <section aria-label="All Research Domains" className="reveal-section space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#35DDF5]">
              Domain Atlas
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#F1F2FF]">
              All Four SYNAPSE Research Tracks
            </h2>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
            {WORLDS.map((world, idx) => {
              const projects = PROJECTS.filter((p) => p.worldId === world.id);
              return (
                <div
                  key={world.id}
                  className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 flex flex-col justify-between transition-colors hover:border-[#2E386C]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#929AB5]">
                      <span style={{color: world.accentHex}}>DOMAIN 0{idx + 1}</span>
                      <span>{world.discipline}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-[#F1F2FF]">
                      {world.name}
                    </h3>
                    <p className="text-sm text-[#35DDF5] mt-0.5">{world.subtitle}</p>
                    <p className="mt-3 text-sm text-[#929AB5] leading-relaxed">
                      {world.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {world.keyDomains.map((kd) => (
                        <span
                          key={kd}
                          className="rounded border border-[#1E2547] bg-[#080B18] px-2.5 py-1 font-mono text-[10px] text-[#929AB5]"
                        >
                          {kd}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[#1C2344] pt-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#929AB5]">
                        Projects ({projects.length})
                      </p>
                      {projects.map((proj) => (
                        <Link
                          key={proj.id}
                          to={`/projects/${proj.slug}`}
                          className="flex items-center justify-between rounded-lg border border-[#1E2547] bg-[#101631] px-3 py-2 text-xs text-[#F1F2FF] hover:border-[#35DDF5]/60 transition-colors"
                        >
                          <span className="truncate">{proj.shortTitle}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#35DDF5] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={world.route}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#2B3563] bg-[#151A35] px-4 py-2 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 transition-colors"
                    >
                      <span>Open {world.name} Page</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Filterable Project Directory */}
        <section className="reveal-section border-t border-[#1E2547] pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
                Filter All Case Studies by Category
              </h2>
              <p className="mt-1 text-xs text-[#929AB5]">
                Inspect projects across Machine Learning, Deep Learning, Computer Vision, Neuroscience, BCI, Applied AI, and Research.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'border-[#725BFF] bg-[#725BFF] text-[#F1F2FF]'
                      : 'border-[#1E2547] bg-[#0D1226] text-[#929AB5] hover:text-[#F1F2FF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            key={selectedCategory}
            initial={reducedMotion ? false : {opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredIndexProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={reducedMotion ? false : {opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.3, delay: Math.min(idx * 0.04, 0.18), ease: [0.16, 1, 0.3, 1]}}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>
    </div>
  );
}
