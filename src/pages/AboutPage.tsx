import {useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, FileText, Github, GraduationCap, MapPin} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {SKILL_GROUPS} from '../data/skills';
import {ACHIEVEMENTS} from '../data/achievements';
import {useScrollChoreography} from '../utils/useScrollChoreography';

interface AboutPageProps {
  onOpenResume: () => void;
}

export function AboutPage({onOpenResume}: AboutPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useScrollChoreography(containerRef);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Profile Hero */}
        <section className="border-b border-[#1D2445] pb-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
              {PROFILE.owner.positioning}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F1F2FF]">
              {PROFILE.owner.name}
            </h1>
            <div className="space-y-4 text-base text-[#929AB5] leading-relaxed">
              {PROFILE.owner.aboutOpening.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-5 py-2.5 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] transition-colors cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                <span>View Resume</span>
              </button>
              <a
                href={PROFILE.links.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2B3563] bg-[#151A35] px-5 py-2.5 text-sm font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 transition-colors"
              >
                <Github className="h-4 w-4" />
                <span>GitHub (@{PROFILE.links.githubUsername})</span>
              </a>
            </div>
          </div>

          {/* Academic Credential Panel */}
          <aside className="lg:col-span-5 rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-5">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#35DDF5]">
              Academic Profile
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3 border-b border-[#1A2142] pb-4">
                <GraduationCap className="h-5 w-5 text-[#725BFF] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-[#F1F2FF]">{PROFILE.owner.degree}</div>
                  <div className="text-xs text-[#929AB5] mt-0.5">
                    {PROFILE.owner.year} · {PROFILE.owner.institution}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-[#1A2142] pb-4">
                <span className="text-[#929AB5]">Cumulative GPA</span>
                <span className="font-mono text-lg font-semibold text-[#35DDF5] tabular-nums">
                  {PROFILE.owner.cgpa}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#929AB5]">
                  <MapPin className="h-4 w-4 text-[#725BFF]" />
                  <span>Location</span>
                </span>
                <span className="text-[#F1F2FF]">{PROFILE.owner.location}</span>
              </div>
            </div>
          </aside>
        </section>

        {/* Academic Journey & Engineering Philosophy */}
        <section className="reveal-section grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
              Academic Journey &amp; Research Direction
            </h2>
            <p className="text-sm text-[#929AB5] leading-relaxed">
              {PROFILE.owner.academicJourney}
            </p>
          </div>
          <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
              Engineering Philosophy
            </h2>
            <p className="text-sm text-[#929AB5] leading-relaxed">
              {PROFILE.owner.engineeringPhilosophy}
            </p>
          </div>
        </section>

        {/* Core Interests */}
        <section className="reveal-section space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
            Core Scientific &amp; Technical Interests
          </h2>
          <div className="reveal-stagger-group grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROFILE.owner.researchInterests.map((interest, idx) => (
              <div
                key={interest}
                className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] px-5 py-4 flex items-baseline gap-3 transition-colors hover:border-[#2C376B]"
              >
                <span className="font-mono text-xs text-[#35DDF5] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-medium text-[#F1F2FF]">{interest}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section className="reveal-section space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
            Highlights &amp; Experience
          </h2>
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
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#F1F2FF]">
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
                <div className="mt-5 pt-4 border-t border-[#1C2344] text-xs font-mono text-[#929AB5]">
                  {item.organization} · {item.period}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills Matrix (Zero Percentages) */}
        <section className="reveal-section space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#F1F2FF]">
              Technical Capabilities
            </h2>
            <Link
              to="/universe"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#35DDF5] hover:underline"
            >
              <span>See Applied Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="reveal-stagger-group grid grid-cols-1 gap-6 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="reveal-stagger-item rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-4 transition-colors hover:border-[#2C376B]"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F1F2FF]">
                    {group.name}
                  </h3>
                  <p className="text-xs text-[#929AB5] mt-0.5">{group.focus}</p>
                </div>
                <ul className="space-y-3">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="border-t border-[#181F3D] pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="font-mono text-xs font-semibold text-[#35DDF5]">
                        {skill.name}
                      </div>
                      <p className="text-xs text-[#929AB5] mt-0.5 leading-relaxed">
                        {skill.evidence}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
