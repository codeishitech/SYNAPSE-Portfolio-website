import {useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {
  RESEARCH_DOMAINS,
  RESEARCH_NOTES,
  RESEARCH_TIMELINE,
  RESEARCH_TRACKS,
} from '../data/research';
import {PROJECTS} from '../data/projects';
import {WORLD_MAP} from '../data/worlds';
import {V1EncodingVisualizer} from '../components/visualizers/V1EncodingVisualizer';
import {MotorMindVisualizer} from '../components/visualizers/MotorMindVisualizer';
import {CharacterRecogVisualizer} from '../components/visualizers/CharacterRecogVisualizer';
import {NeuralNetworkVisualizer} from '../components/visualizers/NeuralNetworkVisualizer';
import {useScrollChoreography} from '../utils/useScrollChoreography';

type LabStudy = 'v1' | 'eeg' | 'ocr';

export function ResearchPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeStudy, setActiveStudy] = useState<LabStudy>('v1');

  useScrollChoreography(containerRef, [selectedCategory]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(RESEARCH_NOTES.map((n) => n.category)))],
    [],
  );

  const visibleNotes = useMemo(() => {
    if (selectedCategory === 'All') return RESEARCH_NOTES;
    return RESEARCH_NOTES.filter((n) => n.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-24 pb-20">
      <div
        aria-hidden="true"
        className="scroll-progress-bar fixed top-16 left-0 right-0 z-30 h-[2px] bg-gradient-to-r from-[#725BFF] to-[#35DDF5] pointer-events-none"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <header className="border-b border-[#1D2445] pb-8 space-y-5">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
              Research Station · Scientific Inquiry &amp; Neural Computation
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F1F2FF]">
              Research
            </h1>
            <p className="mt-4 text-base text-[#929AB5] leading-relaxed">
              Experimental studies bridging biological cortical computation, EEG brain-computer interfaces, computer vision transfer learning, and calibrated applied machine learning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[#929AB5]">
            {RESEARCH_DOMAINS.map((domain, idx) => (
              <span key={domain}>
                {idx > 0 && <span className="mr-4 text-[#2C3563]">·</span>}
                <span className="text-[#F1F2FF]">{domain}</span>
              </span>
            ))}
          </div>
        </header>

        {/* Interactive Research Apparatus Switcher */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
                Interactive Experimental Apparatus
              </h2>
              <p className="mt-1 text-sm text-[#929AB5]">
                Inspect primary neural encoding, EEG motor imagery, and 52-class transfer learning pipelines.
              </p>
            </div>

            <div
              role="group"
              aria-label="Select research experiment visualizer"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1E2547] bg-[#0D1226] p-1"
            >
              <button
                type="button"
                onClick={() => setActiveStudy('v1')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeStudy === 'v1'
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                V1 Neural Encoding
              </button>
              <button
                type="button"
                onClick={() => setActiveStudy('eeg')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeStudy === 'eeg'
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                MotorMind EEG-BCI
              </button>
              <button
                type="button"
                onClick={() => setActiveStudy('ocr')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeStudy === 'ocr'
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                52-Class Transfer OCR
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStudy}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            >
              {activeStudy === 'v1' && <V1EncodingVisualizer />}
              {activeStudy === 'eeg' && <MotorMindVisualizer />}
              {activeStudy === 'ocr' && <CharacterRecogVisualizer />}
            </motion.div>
          </AnimatePresence>

          <div className="reveal-section">
            <NeuralNetworkVisualizer />
          </div>
        </section>

        {/* Active Research Tracks */}
        <section className="reveal-section space-y-6 border-t border-[#1D2445] pt-12">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Primary Research Tracks
            </h2>
            <p className="mt-1 text-sm text-[#929AB5]">
              Ongoing lines of inquiry linking formal hypotheses to implemented experiments.
            </p>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-6 lg:grid-cols-2">
            {RESEARCH_TRACKS.map((track) => {
              const world = WORLD_MAP[track.worldId];
              const relatedProjects = PROJECTS.filter((p) =>
                track.relatedProjectSlugs.includes(p.slug),
              );

              return (
                <article
                  key={track.id}
                  className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 flex flex-col justify-between transition-colors hover:border-[#2E386C]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#929AB5]">
                      <span style={{color: world?.accentHex ?? '#35DDF5'}} className="font-medium">
                        {world?.name}
                      </span>
                      <span className="font-mono text-[11px]">{track.status}</span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold text-[#F1F2FF]">
                      {track.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#929AB5] leading-relaxed">
                      {track.thesis}
                    </p>

                    <div className="mt-5 border-t border-[#1C2344] pt-4 space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#35DDF5]">
                        Key Research Questions
                      </p>
                      <ul className="space-y-1.5 text-xs text-[#929AB5] leading-relaxed">
                        {track.questions.map((q) => (
                          <li key={q}>· {q}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 text-xs text-[#929AB5]">
                      <span className="font-medium text-[#F1F2FF]">Methods: </span>
                      {track.methods.join(' · ')}
                    </div>
                  </div>

                  {relatedProjects.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-[#1C2344] space-y-2">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[#929AB5]">
                        Linked Case Studies
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {relatedProjects.map((proj) => (
                          <Link
                            key={proj.id}
                            to={`/projects/${proj.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#35DDF5] hover:underline"
                          >
                            <span>{proj.shortTitle}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Research Timeline */}
        <section className="reveal-section border-t border-[#1D2445] pt-12 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
            Research &amp; Engineering Progression
          </h2>
          <div className="reveal-stagger-group grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {RESEARCH_TIMELINE.map((step) => (
              <div
                key={step.period}
                className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2 transition-colors hover:border-[#35DDF5]/45"
              >
                <div className="font-mono text-xs text-[#35DDF5]">{step.period}</div>
                <div className="font-display text-base font-semibold text-[#F1F2FF]">
                  {step.title}
                </div>
                <p className="text-xs text-[#929AB5] leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Notes & Literature Synthesis */}
        <section className="reveal-section border-t border-[#1D2445] pt-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
                Technical Notes &amp; Audit Observations
              </h2>
              <p className="mt-1 text-sm text-[#929AB5]">
                Verified observations from controlled experiments and methodological audits.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter research notes"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1E2547] bg-[#0D1226] p-1 self-start sm:self-auto"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#725BFF] text-[#F1F2FF]'
                      : 'text-[#929AB5] hover:text-[#F1F2FF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {visibleNotes.map((note) => (
              <article
                key={note.id}
                className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#929AB5]">
                  <span className="text-[#35DDF5] font-medium">{note.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{note.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#F1F2FF]">{note.status}</span>
                </div>

                <h3 className="font-display text-xl font-semibold text-[#F1F2FF]">
                  {note.title}
                </h3>
                <p className="text-sm text-[#929AB5] leading-relaxed max-w-4xl">
                  {note.abstract}
                </p>

                <ul className="pt-2 space-y-1.5 text-xs">
                  {note.keyFindings.map((finding) => (
                    <li key={finding} className="text-[#929AB5]">
                      · {finding}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
