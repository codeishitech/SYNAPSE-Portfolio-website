import {useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, ExternalLink} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {PROJECTS} from '../data/projects';
import {WORLDS, WORLD_MAP} from '../data/worlds';
import {RESEARCH_INTEREST_CARDS, SKILL_GROUPS} from '../data/skills';
import {ACHIEVEMENTS} from '../data/achievements';
import {InteractiveTerminal} from '../components/InteractiveTerminal';
import {useScrollChoreography} from '../utils/useScrollChoreography';
import type {ProjectCategory, SkillItem, WorldId} from '../types/portfolio';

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

export function MissionControlPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedWorld, setSelectedWorld] = useState<'all' | WorldId>('all');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(SKILL_GROUPS[0].skills[0]);

  useScrollChoreography(containerRef);

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((p) => {
      const worldOk = selectedWorld === 'all' || p.worldId === selectedWorld;
      const catOk = selectedCategory === 'All' || p.categories.includes(selectedCategory);
      return worldOk && catOk;
    });
  }, [selectedWorld, selectedCategory]);

  const totalSkills = SKILL_GROUPS.reduce((acc, g) => acc + g.skills.length, 0);
  const relatedSkillProjects = PROJECTS.filter((p) =>
    selectedSkill.relatedProjects.includes(p.slug),
  );

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <header className="border-b border-[#1D2445] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
              Engineering &amp; Research Operations
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F1F2FF]">
              Mission Control
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#929AB5] max-w-2xl">
              Audited capability index, academic &amp; research milestones, interactive CLI terminal, and project registry for {PROFILE.owner.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 border border-[#1E2547] bg-[#0D1226] rounded-xl px-5 py-3.5">
            <div>
              <div className="font-mono text-lg font-semibold text-[#35DDF5] tabular-nums">
                {PROFILE.owner.cgpa}
              </div>
              <div className="text-[11px] text-[#929AB5]">Verified CGPA</div>
            </div>
            <div className="h-8 w-[1px] bg-[#1E2547]" aria-hidden="true" />
            <div>
              <div className="font-mono text-lg font-semibold text-[#F1F2FF] tabular-nums">
                {PROJECTS.length}
              </div>
              <div className="text-[11px] text-[#929AB5]">Case Studies</div>
            </div>
            <div className="h-8 w-[1px] bg-[#1E2547]" aria-hidden="true" />
            <div>
              <div className="font-mono text-lg font-semibold text-[#F1F2FF] tabular-nums">
                {totalSkills}
              </div>
              <div className="text-[11px] text-[#929AB5]">Verified Skills</div>
            </div>
          </div>
        </header>

        {/* Interactive Skill Constellation & Evidence Inspector (No arbitrary percentages) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
                Interactive Skill Matrix
              </h2>
              <p className="text-xs sm:text-sm text-[#929AB5] mt-1">
                Select any verified competency below to inspect repository evidence and linked case studies.
              </p>
            </div>
            <a
              href={PROFILE.links.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#35DDF5] hover:underline"
            >
              <span>Inspect 24 Public Repos</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-3"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F1F2FF]">
                      {group.name}
                    </h3>
                    <p className="text-[11px] text-[#929AB5] mt-0.5 leading-relaxed">
                      {group.focus}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {group.skills.map((skill) => {
                      const active = selectedSkill.name === skill.name;
                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() => setSelectedSkill(skill)}
                          className={`rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-[#35DDF5] bg-[#162044] text-[#35DDF5]'
                              : 'border-[#1E2547] bg-[#080B18] text-[#F1F2FF]/85 hover:border-[#725BFF]/60'
                          }`}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Skill Evidence Card */}
            <aside className="lg:col-span-4 rounded-xl border border-[#242D57] bg-[#0D1226] p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSkill.name}
                  initial={{opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -4}}
                  transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                  className="space-y-4"
                >
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#35DDF5]">
                      Verified Repository Evidence
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#F1F2FF]">
                      {selectedSkill.name}
                    </h3>
                  </div>
                  <p className="text-sm text-[#929AB5] leading-relaxed">
                    {selectedSkill.evidence}
                  </p>

                  <div className="border-t border-[#1A2142] pt-4 space-y-2.5">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#929AB5]">
                      Applied Case Studies ({relatedSkillProjects.length})
                    </div>
                    {relatedSkillProjects.length > 0 ? (
                      <div className="space-y-2">
                        {relatedSkillProjects.map((proj) => (
                          <Link
                            key={proj.id}
                            to={`/projects/${proj.slug}`}
                            className="flex items-center justify-between rounded-lg border border-[#1E2547] bg-[#080B18] px-3 py-2 text-xs text-[#F1F2FF] hover:border-[#35DDF5]/60 transition-colors"
                          >
                            <span className="truncate">{proj.shortTitle}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#35DDF5] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#929AB5]">
                        Applied across algorithmic problem solving and academic coursework.
                      </p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </aside>
          </div>
        </section>

        {/* Research Interests & Achievements Timeline */}
        <section className="reveal-section grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Research Focus Areas
            </h2>
            <div className="space-y-3">
              {RESEARCH_INTEREST_CARDS.map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-4 space-y-1"
                >
                  <div className="font-display text-sm font-semibold text-[#35DDF5]">
                    {card.name}
                  </div>
                  <p className="text-xs text-[#929AB5] leading-relaxed">{card.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Academic, Research &amp; Hackathon Timeline
            </h2>
            <div className="space-y-3">
              {ACHIEVEMENTS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#35DDF5]">{item.badgeText}</span>
                    <span className="text-[#929AB5]">
                      {item.organization} · {item.period}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#F1F2FF]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#929AB5] leading-relaxed">
                    {item.description}
                  </p>
                  {item.verificationNote && (
                    <p className="font-mono text-[11px] text-[#929AB5]/90">
                      Verification Note: {item.verificationNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Portfolio Terminal */}
        <section className="reveal-section space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Interactive Portfolio Terminal
            </h2>
            <p className="text-xs sm:text-sm text-[#929AB5] mt-1">
              Query verified credentials, repositories, research summaries, and developer links directly from the CLI.
            </p>
          </div>
          <InteractiveTerminal />
        </section>

        {/* Interactive Project Registry */}
        <section className="reveal-section space-y-5">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
                  Project &amp; Experiment Registry
                </h2>
                <p className="text-xs text-[#929AB5] mt-1">
                  Filter audited repositories by SYNAPSE world and research/engineering category.
                </p>
              </div>

              {/* World Filter Controls */}
              <div
                role="group"
                aria-label="Filter projects by world"
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#1E2547] bg-[#0D1226] p-1"
              >
                <button
                  type="button"
                  onClick={() => setSelectedWorld('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedWorld === 'all'
                      ? 'bg-[#725BFF] text-[#F1F2FF]'
                      : 'text-[#929AB5] hover:text-[#F1F2FF]'
                  }`}
                >
                  All Worlds
                </button>
                {WORLDS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWorld(w.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedWorld === w.id
                        ? 'bg-[#172047] text-[#35DDF5]'
                        : 'text-[#929AB5] hover:text-[#F1F2FF]'
                    }`}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter Controls */}
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'border-[#35DDF5] bg-[#162044] text-[#35DDF5]'
                      : 'border-[#1E2547] bg-[#0D1226] text-[#929AB5] hover:text-[#F1F2FF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#1E2547] bg-[#0D1226]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2547] text-[11px] font-mono uppercase tracking-wider text-[#929AB5]">
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">World &amp; Status</th>
                  <th className="px-5 py-3.5">Primary Metric</th>
                  <th className="px-5 py-3.5">Year</th>
                  <th className="px-5 py-3.5 text-right">Case Study</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181F3D] text-sm">
                {filteredProjects.map((project) => {
                  const world = WORLD_MAP[project.worldId];
                  const topMetric = project.metrics[0];
                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-[#111732] transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-[#F1F2FF]">{project.shortTitle}</div>
                        <div className="text-xs text-[#929AB5] mt-0.5">{project.domain}</div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Link
                          to={world?.route ?? '/universe'}
                          className="font-mono text-xs hover:underline block"
                          style={{color: world?.accentHex ?? '#35DDF5'}}
                        >
                          {world?.name}
                        </Link>
                        <span className="font-mono text-[11px] text-[#929AB5]">{project.status}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {topMetric && (
                          <div>
                            <span className="font-mono text-sm font-semibold text-[#F1F2FF] tabular-nums">
                              {topMetric.value}
                            </span>
                            <span className="ml-2 text-xs text-[#929AB5]">
                              {topMetric.label}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#929AB5] tabular-nums whitespace-nowrap">
                        {project.year}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#35DDF5] hover:underline"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
