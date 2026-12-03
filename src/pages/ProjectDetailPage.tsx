import {useRef} from 'react';
import {Link, useParams} from 'react-router-dom';
import {motion} from 'motion/react';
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
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Github,
  Globe,
} from 'lucide-react';
import {PROJECTS} from '../data/projects';
import {WORLD_MAP} from '../data/worlds';
import {MotorMindVisualizer} from '../components/visualizers/MotorMindVisualizer';
import {V1EncodingVisualizer} from '../components/visualizers/V1EncodingVisualizer';
import {CharacterRecogVisualizer} from '../components/visualizers/CharacterRecogVisualizer';
import {PureScanVisualizer} from '../components/visualizers/PureScanVisualizer';
import {LandslideVisualizer} from '../components/visualizers/LandslideVisualizer';
import {ShoppingAgentVisualizer} from '../components/visualizers/ShoppingAgentVisualizer';
import {useScrollChoreography} from '../utils/useScrollChoreography';
import {useReducedMotionPreference} from '../utils/webgl';
import type {ProjectVisualizerType} from '../types/portfolio';

function renderProjectVisualizer(type: ProjectVisualizerType) {
  switch (type) {
    case 'motormind-eeg':
      return <MotorMindVisualizer />;
    case 'v1-encoding':
      return <V1EncodingVisualizer />;
    case 'character-recog':
      return <CharacterRecogVisualizer />;
    case 'purescan':
      return <PureScanVisualizer />;
    case 'landslide-guard':
      return <LandslideVisualizer />;
    case 'shopping-agent':
      return <ShoppingAgentVisualizer />;
    default:
      return null;
  }
}

export function ProjectDetailPage() {
  const {slug} = useParams<{slug: string}>();
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const project = PROJECTS.find((p) => p.slug === slug);

  useScrollChoreography(containerRef, [slug]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-28 pb-20 px-4">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <p className="font-mono text-xs text-[#35DDF5]">CASE STUDY NOT FOUND</p>
          <h1 className="font-display text-3xl font-bold">
            Project record does not exist.
          </h1>
          <p className="text-sm text-[#929AB5]">
            Return to the SYNAPSE Universe to browse all verified engineering and research projects.
          </p>
          <div className="pt-4">
            <Link
              to="/universe"
              className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-5 py-2.5 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.98] transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Universe</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const world = WORLD_MAP[project.worldId];
  const siblingProjects = PROJECTS.filter(
    (p) => p.worldId === project.worldId && p.id !== project.id,
  ).slice(0, 4);
  const customVisualizer = renderProjectVisualizer(project.visualizerType);
  const hasSecondarySeries = project.benchmarkSeries?.some((pt) => pt.secondary !== undefined);
  const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-24 pb-20">
      {/* Top Reading Progress Indicator */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar fixed top-16 left-0 right-0 z-30 h-[2px] origin-left bg-gradient-to-r from-[#725BFF] via-[#35DDF5] to-[#725BFF] pointer-events-none"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 8}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.35, ease: easeOut}}
          className="flex flex-wrap items-center gap-3 text-xs text-[#929AB5] mb-8"
        >
          <Link
            to="/universe"
            className="inline-flex items-center gap-1.5 hover:text-[#35DDF5] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Universe</span>
          </Link>
          <span aria-hidden="true">/</span>
          {world && (
            <>
              <Link to={world.route} className="hover:text-[#35DDF5] transition-colors">
                {world.name}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-[#F1F2FF] truncate">{project.shortTitle}</span>
        </motion.div>

        {/* Header */}
        <motion.header
          initial={reducedMotion ? false : {opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.05, ease: easeOut}}
          className="border-b border-[#1D2445] pb-8"
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#929AB5]">
            <span style={{color: world?.accentHex ?? '#35DDF5'}} className="font-medium">
              {world?.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.domain}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F1F2FF]">{project.status}</span>
            <span aria-hidden="true">·</span>
            <span>{project.role}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F1F2FF] text-balance">
            {project.title}
          </h1>
          <p className="mt-3 text-lg text-[#929AB5]">{project.subtitle}</p>
          <p className="mt-2 font-mono text-xs text-[#929AB5]">
            Domains: {project.categories.join(' · ')}
          </p>

          {/* Action Links */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2B3563] bg-[#151A35] px-4 py-2 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 hover:text-[#35DDF5] active:scale-[0.98] transition-all"
              >
                <Github className="h-3.5 w-3.5" />
                <span>View GitHub Repository</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-4 py-2 text-xs font-medium text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.98] transition-all"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Open Verified Live Demo</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {world && (
              <Link
                to={world.route}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2547] bg-[#0D1226] px-4 py-2 text-xs font-medium text-[#929AB5] hover:border-[#2D386B] hover:text-[#F1F2FF] active:scale-[0.98] transition-all"
              >
                <span>Explore {world.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </motion.header>

        {/* Quantitative Metrics Strip */}
        <section className="reveal-stagger-group grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#1D2445] py-8">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 transition-colors hover:border-[#2C376B]"
            >
              <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#35DDF5] tabular-nums">
                {metric.value}
              </div>
              <div className="mt-1 text-sm font-medium text-[#F1F2FF]">{metric.label}</div>
              {metric.context && (
                <div className="mt-1 text-xs text-[#929AB5]">{metric.context}</div>
              )}
            </div>
          ))}
        </section>

        {/* Interactive Custom Architecture / Signal Visualizer */}
        {customVisualizer && (
          <section className="reveal-section mt-10">
            {customVisualizer}
          </section>
        )}

        {/* Narrative & Technical Architecture */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-9">
            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Overview
              </h2>
              <p className="text-base text-[#929AB5] leading-relaxed">{project.summary}</p>
            </section>

            <section className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2 transition-colors hover:border-[#2C376B]">
                <h2 className="font-display text-base font-semibold text-[#F1F2FF]">
                  Problem Statement
                </h2>
                <p className="text-sm text-[#929AB5] leading-relaxed">
                  {project.problemStatement}
                </p>
              </div>
              <div className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2 transition-colors hover:border-[#2C376B]">
                <h2 className="font-display text-base font-semibold text-[#F1F2FF]">
                  Research &amp; Engineering Motivation
                </h2>
                <p className="text-sm text-[#929AB5] leading-relaxed">
                  {project.motivation}
                </p>
              </div>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Technical Challenges
              </h2>
              <ul className="reveal-stagger-group space-y-2.5">
                {project.technicalChallenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="reveal-stagger-item rounded-lg border border-[#1C2344] bg-[#0D1226] px-4 py-3 text-sm text-[#929AB5] leading-relaxed transition-colors hover:border-[#2A3566]"
                  >
                    · {challenge}
                  </li>
                ))}
              </ul>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Dataset &amp; Preprocessing
              </h2>
              <p className="text-sm sm:text-base text-[#929AB5] leading-relaxed">
                {project.datasetAndPreprocessing}
              </p>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                System &amp; Model Architecture
              </h2>
              <p className="text-sm sm:text-base text-[#929AB5] leading-relaxed">
                {project.architectureOverview}
              </p>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Methodology
              </h2>
              <ul className="reveal-stagger-group space-y-3">
                {project.methodology.map((step, idx) => (
                  <li
                    key={step}
                    className="reveal-stagger-item flex items-start gap-3 rounded-lg border border-[#1C2344] bg-[#0D1226] p-4 text-sm text-[#929AB5] leading-relaxed transition-colors hover:border-[#2A3566]"
                  >
                    <span className="font-mono text-xs text-[#35DDF5] pt-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Individual Contribution
              </h2>
              <p className="text-sm sm:text-base text-[#929AB5] leading-relaxed">
                {project.individualContribution}
              </p>
            </section>

            <section className="reveal-section space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                Experiments &amp; Results
              </h2>
              <p className="text-sm sm:text-base text-[#F1F2FF]/90 leading-relaxed">
                {project.resultsSummary}
              </p>
              <ul className="reveal-stagger-group space-y-2 pt-1">
                {project.experiments.map((exp) => (
                  <li
                    key={exp}
                    className="reveal-stagger-item rounded-lg border border-[#1C2344] bg-[#0D1226] px-4 py-3 font-mono text-xs text-[#929AB5] leading-relaxed transition-colors hover:border-[#2A3566]"
                  >
                    {exp}
                  </li>
                ))}
              </ul>
            </section>

            {/* Empirical Benchmark Chart */}
            {project.benchmarkSeries && project.benchmarkSeries.length > 0 && (
              <section className="reveal-section space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                    Verified Empirical Benchmark Comparison
                  </h2>
                  <span className="font-mono text-xs text-[#929AB5]">
                    Inspected repository results
                  </span>
                </div>
                <div className="h-64 w-full rounded-xl border border-[#1E2547] bg-[#0D1226] p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={project.benchmarkSeries}>
                      <CartesianGrid stroke="#1C2344" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="label"
                        stroke="#929AB5"
                        fontSize={10}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#929AB5"
                        fontSize={10}
                        tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#080B18',
                          border: '1px solid #283260',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#F1F2FF',
                        }}
                      />
                      {hasSecondarySeries && <Legend wrapperStyle={{fontSize: '11px'}} />}
                      <Bar
                        dataKey="primary"
                        name={hasSecondarySeries ? 'Primary Score (ROC-AUC)' : 'Primary Metric'}
                        fill="#35DDF5"
                        radius={[4, 4, 0, 0]}
                      />
                      {hasSecondarySeries && (
                        <Bar
                          dataKey="secondary"
                          name="PR-AUC"
                          fill="#725BFF"
                          radius={[4, 4, 0, 0]}
                        />
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            <section className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2.5">
                <h2 className="font-display text-base font-semibold text-[#F1F2FF]">
                  Limitations &amp; Caveats
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-[#929AB5] leading-relaxed">
                  {project.limitations.map((lim) => (
                    <li key={lim}>· {lim}</li>
                  ))}
                </ul>
              </div>
              <div className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2.5">
                <h2 className="font-display text-base font-semibold text-[#F1F2FF]">
                  Future Improvements
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-[#929AB5] leading-relaxed">
                  {project.futureImprovements.map((imp) => (
                    <li key={imp}>· {imp}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Right Sidebar: Stack, Outcomes, Verification */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="reveal-section rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-4">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F1F2FF]">
                Technologies
              </h3>
              <ul className="space-y-2 text-sm text-[#929AB5]">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="flex items-center justify-between border-b border-[#181F3D] pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="text-[#F1F2FF]">{tech}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="reveal-section rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-4">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F1F2FF]">
                Key Outcomes
              </h3>
              <ul className="space-y-3 text-sm text-[#929AB5] leading-relaxed">
                {project.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="border-b border-[#181F3D] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>

            {project.verificationNote && (
              <div className="reveal-section rounded-xl border border-[#242D57] bg-[#0D1226] p-5 space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[#35DDF5]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Repository Audit Note</span>
                </div>
                <p className="text-xs text-[#929AB5] leading-relaxed">
                  {project.verificationNote}
                </p>
              </div>
            )}
          </aside>
        </div>

        {/* Related Projects */}
        {siblingProjects.length > 0 && (
          <section className="reveal-section mt-16 border-t border-[#1D2445] pt-10">
            <h3 className="font-display text-lg font-semibold text-[#F1F2FF] mb-4">
              More in {world?.name}
            </h3>
            <div className="reveal-stagger-group grid grid-cols-1 gap-4 sm:grid-cols-2">
              {siblingProjects.map((sib) => (
                <Link
                  key={sib.id}
                  to={`/projects/${sib.slug}`}
                  className="reveal-stagger-item group flex items-center justify-between gap-4 rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 hover:border-[#35DDF5]/60 hover:bg-[#111732] transition-all"
                >
                  <div>
                    <div className="text-xs font-mono text-[#929AB5]">
                      {sib.domain} · {sib.year}
                    </div>
                    <div className="mt-1.5 font-display text-base font-semibold text-[#F1F2FF] group-hover:text-[#35DDF5] transition-colors">
                      {sib.title}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#929AB5] group-hover:text-[#35DDF5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
