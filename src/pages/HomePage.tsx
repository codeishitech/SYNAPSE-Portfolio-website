import {lazy, Suspense, useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'motion/react';
import {ArrowRight, ArrowUpRight, Compass, Layers} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {PROJECTS} from '../data/projects';
import {WORLDS} from '../data/worlds';
import {SKILL_GROUPS} from '../data/skills';
import {ACHIEVEMENTS} from '../data/achievements';
import {ProjectCard} from '../components/ProjectCard';
import {NeuralNetworkVisualizer} from '../components/visualizers/NeuralNetworkVisualizer';
import type {ProjectCategory} from '../types/portfolio';
import {useScrollChoreography} from '../utils/useScrollChoreography';
import {
  detectWebGLCapabilities,
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../utils/webgl';

const HeroCanvas = lazy(() =>
  import('../three/HeroCanvas').then((m) => ({default: m.HeroCanvas})),
);

const PROJECT_FILTERS: ('All' | ProjectCategory)[] = [
  'All',
  'Machine Learning',
  'Deep Learning',
  'Computer Vision',
  'Neuroscience',
  'BCI',
  'Applied AI',
  'Research',
];

interface HomePageProps {
  suspendHero3D?: boolean;
}

export function HomePage({suspendHero3D = false}: HomePageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {available: webglAvailable, isSoftwareGl} = detectWebGLCapabilities();
  const isMobile = useIsMobileViewport();
  const reducedMotion = useReducedMotionPreference();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');

  const visibleProjects = useMemo(() => {
    if (selectedCategory === 'All') {
      return PROJECTS.filter((p) => p.featured);
    }
    return PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  useScrollChoreography(containerRef);

  const heroActive = !suspendHero3D;
  const heroEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const scrollToProjects = () => {
    const el = document.getElementById('featured-projects');
    el?.scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth'});
  };

  return (
    <div ref={containerRef} className="bg-[#080B18] text-[#F1F2FF]">
      {/* 1. CINEMATIC 3D HERO */}
      <section className="relative min-h-[92vh] w-full overflow-hidden flex items-center">
        <div className="hero-parallax-layer absolute inset-0 z-0">
          {webglAvailable && !reducedMotion && !suspendHero3D ? (
            <Suspense
              fallback={
                <div className="h-full w-full bg-[#080B18] synapse-grid-bg flex items-end justify-end p-8">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#929AB5]/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#35DDF5] animate-pulse" />
                    <span>Initializing 3D Neural Field...</span>
                  </div>
                </div>
              }
            >
              <HeroCanvas isSoftwareGl={isSoftwareGl} isMobile={isMobile} />
            </Suspense>
          ) : (
            <div className="h-full w-full bg-[#080B18] synapse-grid-bg flex items-center justify-end pr-6 sm:pr-16">
              <svg
                viewBox="0 0 420 340"
                className="w-[340px] sm:w-[440px] h-auto opacity-85"
                aria-hidden="true"
              >
                <g stroke="#253263" strokeWidth="1.2" fill="none">
                  <path d="M90 190 Q160 110 235 168 T365 92" />
                  <path d="M68 104 Q155 170 235 168 T358 242" />
                  <path d="M140 52 Q192 124 235 168 T298 292" />
                  <path d="M115 278 Q175 210 235 168 T330 48" />
                  <path d="M180 96 Q220 132 275 118 T378 168" stroke="#35DDF5" strokeOpacity="0.35" />
                  <path d="M150 236 Q205 190 282 212 T366 196" stroke="#725BFF" strokeOpacity="0.32" />
                </g>
                <circle cx="235" cy="168" r="14" fill="#151A35" stroke="#F1F2FF" strokeOpacity="0.55" strokeWidth="1.5" />
                <circle cx="235" cy="168" r="5" fill="#F8F9FF" />
                <circle cx="90" cy="190" r="4.5" fill="#35DDF5" opacity="0.85" />
                <circle cx="68" cy="104" r="4" fill="#929AB5" />
                <circle cx="140" cy="52" r="4" fill="#725BFF" opacity="0.85" />
                <circle cx="115" cy="278" r="3.5" fill="#35DDF5" opacity="0.7" />
                <circle cx="365" cy="92" r="4.5" fill="#35DDF5" />
                <circle cx="358" cy="242" r="4" fill="#725BFF" opacity="0.85" />
                <circle cx="298" cy="292" r="3.5" fill="#F1F2FF" opacity="0.75" />
                <circle cx="330" cy="48" r="4" fill="#F1F2FF" opacity="0.8" />
                <circle cx="378" cy="168" r="3.5" fill="#35DDF5" opacity="0.8" />
              </svg>
            </div>
          )}
        </div>

        {/* Measured Contrast Scrim for Left Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#080B18]/94 via-[#080B18]/74 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 z-10 bg-gradient-to-t from-[#080B18] to-transparent"
        />

        {/* Semantic DOM Hero Content with choreographed reveal timing */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-24 pb-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <motion.div
              initial={reducedMotion ? false : {opacity: 0, y: 12}}
              animate={heroActive || reducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 12}}
              transition={{duration: 0.55, delay: 0.08, ease: heroEase}}
              className="flex flex-wrap items-center gap-x-3 gap-y-1"
            >
              <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#F8F9FF]">
                {PROFILE.owner.name}
              </span>
              <span className="text-[#3A4578]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs sm:text-sm tracking-[0.12em] text-[#35DDF5]">
                {PROFILE.owner.positioning}
              </span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : {opacity: 0, y: 18}}
              animate={heroActive || reducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 18}}
              transition={{duration: 0.68, delay: 0.18, ease: heroEase}}
              className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F1F2FF] leading-[1.08] text-balance"
            >
              {PROFILE.tagline}
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : {opacity: 0, y: 14}}
              animate={heroActive || reducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 14}}
              transition={{duration: 0.6, delay: 0.3, ease: heroEase}}
              className="mt-5 text-base sm:text-lg text-[#929AB5] leading-relaxed max-w-xl"
            >
              {PROFILE.owner.bioShort}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : {opacity: 0, y: 14}}
              animate={heroActive || reducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 14}}
              transition={{duration: 0.58, delay: 0.4, ease: heroEase}}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/universe"
                className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-6 py-3 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <Compass className="h-4 w-4" />
                <span>Explore the Universe</span>
              </Link>
              <button
                type="button"
                onClick={scrollToProjects}
                className="inline-flex items-center gap-2 rounded-lg border border-[#2C3563] bg-[#0D1226]/90 px-6 py-3 text-sm font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 hover:text-[#35DDF5] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <Layers className="h-4 w-4" />
                <span>View My Work</span>
              </button>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : {opacity: 0, y: 12}}
              animate={heroActive || reducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 12}}
              transition={{duration: 0.6, delay: 0.52, ease: heroEase}}
              className="mt-12 grid grid-cols-3 gap-6 border-t border-[#1D2445] pt-6 max-w-lg"
            >
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#F1F2FF] tabular-nums">
                  {PROFILE.owner.cgpa}
                </div>
                <div className="text-xs text-[#929AB5]">B.Tech CSE CGPA</div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#F1F2FF] tabular-nums">
                  4 Domains
                </div>
                <div className="text-xs text-[#929AB5]">Research Pillars</div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#F1F2FF] tabular-nums">
                  NIET
                </div>
                <div className="text-xs text-[#929AB5]">Greater Noida</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION */}
      <section className="reveal-section border-t border-[#181F3D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Introduction
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF] text-balance">
                Engineering intelligent systems grounded in scientific rigor.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5 text-base text-[#929AB5] leading-relaxed">
              <p>{PROFILE.owner.aboutOpening[0]}</p>
              <p>{PROFILE.owner.aboutOpening[1]}</p>
              <div className="pt-2 flex flex-wrap items-center gap-6 text-sm">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 font-medium text-[#F1F2FF] hover:text-[#35DDF5] transition-colors"
                >
                  <span>Full Academic &amp; Engineering Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/mission-control"
                  className="inline-flex items-center gap-1.5 font-medium text-[#929AB5] hover:text-[#35DDF5] transition-colors"
                >
                  <span>Open Mission Control</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED & FILTERABLE PROJECTS */}
      <section
        id="featured-projects"
        className="reveal-section border-t border-[#181F3D] bg-[#0A0E1F] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Verified GitHub Repositories &amp; Research
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF]">
                {selectedCategory === 'All' ? 'Featured Projects' : `${selectedCategory} Projects`}
              </h2>
            </div>
            <Link
              to="/mission-control"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#35DDF5] hover:underline whitespace-nowrap"
            >
              <span>Inspect All {PROJECTS.length} Indexed Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive Category Filters */}
          <div
            role="group"
            aria-label="Filter featured projects by domain"
            className="mb-8 flex flex-wrap items-center gap-1.5"
          >
            {PROJECT_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'border-[#725BFF] bg-[#725BFF] text-[#F1F2FF]'
                    : 'border-[#1E2547] bg-[#0D1226] text-[#929AB5] hover:border-[#35DDF5]/50 hover:text-[#F1F2FF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <motion.div
            key={selectedCategory}
            initial={reducedMotion ? false : {opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {visibleProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={reducedMotion ? false : {opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.32, delay: Math.min(idx * 0.045, 0.2), ease: [0.16, 1, 0.3, 1]}}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 4. RESEARCH INTERESTS & SIGNAL VISUALIZER */}
      <section className="reveal-section border-t border-[#181F3D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Scientific Inquiry
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF]">
                Research Interests
              </h2>
            </div>
            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#35DDF5] hover:underline whitespace-nowrap"
            >
              <span>Enter Research Station</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 border-t border-[#1E2547] pt-8">
            {PROFILE.owner.researchInterests.map((interest, idx) => (
              <div
                key={interest}
                className="reveal-stagger-item flex items-baseline gap-4 border-b border-[#171E3B] pb-4"
              >
                <span className="font-mono text-xs text-[#725BFF] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-base font-medium text-[#F1F2FF]">{interest}</span>
              </div>
            ))}
          </div>

          <NeuralNetworkVisualizer />
        </div>
      </section>

      {/* 5. UNIVERSE PREVIEW */}
      <section className="reveal-section border-t border-[#181F3D] bg-[#0A0E1F] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Research Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF] text-balance">
                Four Intelligence Domains of SYNAPSE
              </h2>
              <p className="mt-3 text-base text-[#929AB5]">
                Inspect each research pillar across computational neuroscience, computer vision, and applied AI, or open its full case studies.
              </p>
            </div>
            <Link
              to="/universe"
              className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-5 py-2.5 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] transition-colors whitespace-nowrap self-start lg:self-auto"
            >
              <Compass className="h-4 w-4" />
              <span>Explore Research Universe</span>
            </Link>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WORLDS.map((world, idx) => (
              <Link
                key={world.id}
                to={world.route}
                className="reveal-stagger-item group flex flex-col justify-between rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#35DDF5]/60 hover:bg-[#111732]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[#929AB5]">
                    <span>0{idx + 1}</span>
                    <span style={{color: world.accentHex}}>{world.instrumentSpecs[0]?.value}</span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold tracking-wide text-[#F1F2FF] group-hover:text-[#35DDF5] transition-colors">
                    {world.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#929AB5]">{world.subtitle}</p>
                  <p className="mt-3 text-sm text-[#929AB5] leading-relaxed">
                    {world.shortDescription}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1C2344] flex items-center justify-between text-xs font-medium text-[#F1F2FF] group-hover:text-[#35DDF5]">
                  <span>Enter Domain</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SKILLS PREVIEW (Evidence-Backed, Zero Arbitrary Percentages) */}
      <section className="reveal-section border-t border-[#181F3D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Verified Engineering &amp; Research Stack
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF]">
                Technical Capabilities
              </h2>
            </div>
            <Link
              to="/mission-control"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#35DDF5] hover:underline whitespace-nowrap"
            >
              <span>Inspect Interactive Skill Matrix</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-4 transition-colors hover:border-[#2C376B]"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F1F2FF]">
                    {group.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#929AB5] leading-relaxed">{group.focus}</p>
                </div>
                <ul className="space-y-3 border-t border-[#181F3D] pt-4">
                  {group.skills.map((skill) => (
                    <li key={skill.name} className="space-y-0.5">
                      <div className="font-mono text-xs font-semibold text-[#35DDF5]">
                        {skill.name}
                      </div>
                      <p className="text-xs text-[#929AB5] leading-relaxed">{skill.evidence}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. ACHIEVEMENT HIGHLIGHTS */}
      <section className="reveal-section border-t border-[#181F3D] bg-[#0A0E1F] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
              Academic &amp; Research Standing
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF]">
              Milestones &amp; Recognition
            </h2>
          </div>

          <div className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
            {ACHIEVEMENTS.map((item) => (
              <div
                key={item.id}
                className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 flex flex-col justify-between transition-colors hover:border-[#2C376B]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-semibold text-[#35DDF5]">
                      {item.badgeText}
                    </span>
                    <span className="font-mono text-xs text-[#929AB5]">{item.status}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#F1F2FF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#929AB5] leading-relaxed">
                    {item.description}
                  </p>
                  {item.verificationNote && (
                    <p className="mt-2 font-mono text-[11px] text-[#929AB5]/90">
                      Note: {item.verificationNote}
                    </p>
                  )}
                </div>
                <div className="mt-6 pt-4 border-t border-[#1C2344] text-xs font-mono text-[#929AB5]">
                  {item.organization} · {item.period}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT CTA */}
      <section className="reveal-section border-t border-[#181F3D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#242D57] bg-[#0D1226] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
                Collaboration &amp; Research Inquiries
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F1F2FF] text-balance">
                Let&apos;s Build Something Intelligent.
              </h2>
              <p className="mt-3 text-base text-[#929AB5]">
                Interested in research, engineering, and meaningful applications of AI? Let&apos;s connect.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-6 py-3 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] transition-colors whitespace-nowrap"
              >
                <span>Connect via Profiles</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={PROFILE.links.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2C3563] bg-[#151A35] px-5 py-3 text-sm font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 transition-colors whitespace-nowrap"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
