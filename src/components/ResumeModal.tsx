import {useEffect} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Download, ExternalLink, Printer, X} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {SKILL_GROUPS} from '../data/skills';
import {ACHIEVEMENTS} from '../data/achievements';
import {PROJECTS} from '../data/projects';
import {useReducedMotionPreference} from '../utils/webgl';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({open, onClose}: ResumeModalProps) {
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const pdfHref = `${import.meta.env.BASE_URL}${PROFILE.links.resumePdfPath}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="resume-backdrop"
          initial={reducedMotion ? false : {opacity: 0}}
          animate={{opacity: 1}}
          exit={reducedMotion ? undefined : {opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Ishita Singh Resume Overview"
        >
          <motion.div
            key="resume-panel"
            initial={reducedMotion ? false : {opacity: 0, scale: 0.96, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={reducedMotion ? undefined : {opacity: 0, scale: 0.96, y: 10}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#262E54] bg-[#0D1226] text-[#F1F2FF] shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E2547] px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F1F2FF]">
                  {PROFILE.owner.name} — Curriculum Vitae Overview
                </h2>
                <p className="font-mono text-xs text-[#929AB5]">
                  {PROFILE.owner.positioning} · CGPA {PROFILE.owner.cgpa}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {PROFILE.links.resumeConfigured ? (
                  <a
                    href={pdfHref}
                    download="Ishita_Singh_Resume.pdf"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#725BFF] px-3 py-1.5 text-xs font-medium text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.98] transition-all"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#28325C] bg-[#151A35] px-3 py-1.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print Overview</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Resume Modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#28325C] text-[#929AB5] hover:text-[#F1F2FF] active:scale-[0.95] transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto px-6 py-6 space-y-6 text-sm">
              {!PROFILE.links.resumeConfigured && (
                <div className="rounded-lg border border-[#242D57] bg-[#080B18] px-4 py-3 text-xs text-[#929AB5]">
                  <strong className="text-[#35DDF5]">Configurable PDF Slot:</strong> Place an approved PDF at{' '}
                  <code className="text-[#F1F2FF]">public/{PROFILE.links.resumePdfPath}</code> and set{' '}
                  <code className="text-[#F1F2FF]">resumeConfigured: true</code> in{' '}
                  <code className="text-[#F1F2FF]">src/data/profile.ts</code> to enable one-click PDF downloads. Below is a verified summary from audited sources.
                </div>
              )}

              {/* Education */}
              <section className="space-y-2 border-b border-[#1E2547] pb-5">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#35DDF5]">
                  Education
                </h3>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <p className="font-medium text-[#F1F2FF]">
                    {PROFILE.owner.degree} ({PROFILE.owner.year})
                  </p>
                  <span className="font-mono text-xs text-[#35DDF5] tabular-nums">
                    CGPA: {PROFILE.owner.cgpa}
                  </span>
                </div>
                <p className="text-[#929AB5]">
                  {PROFILE.owner.institution}, {PROFILE.owner.location}
                </p>
              </section>

              {/* Research Interests */}
              <section className="space-y-2 border-b border-[#1E2547] pb-5">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#35DDF5]">
                  Research &amp; Technical Focus
                </h3>
                <p className="text-[#929AB5] leading-relaxed">
                  {PROFILE.owner.researchInterests.join(' · ')}
                </p>
              </section>

              {/* Selected Projects */}
              <section className="space-y-3 border-b border-[#1E2547] pb-5">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#35DDF5]">
                  Selected Research &amp; Engineering Systems
                </h3>
                <div className="space-y-3">
                  {PROJECTS.slice(0, 6).map((project) => (
                    <div key={project.id} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-medium text-[#F1F2FF]">{project.shortTitle}</p>
                        <span className="font-mono text-xs text-[#929AB5] shrink-0">
                          {project.status} · {project.year}
                        </span>
                      </div>
                      <p className="text-xs text-[#929AB5] leading-relaxed">{project.summary}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Core Capabilities */}
              <section className="space-y-3 border-b border-[#1E2547] pb-5">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#35DDF5]">
                  Technical Capabilities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.id} className="space-y-1">
                      <p className="font-medium text-[#F1F2FF]">{group.name}</p>
                      <p className="text-xs text-[#929AB5]">
                        {group.skills.map((s) => s.name).join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Highlights */}
              <section className="space-y-2">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#35DDF5]">
                  Academic, Research &amp; Hackathon Highlights
                </h3>
                <ul className="space-y-2">
                  {ACHIEVEMENTS.map((item) => (
                    <li key={item.id} className="text-xs text-[#929AB5] leading-relaxed">
                      <span className="font-medium text-[#F1F2FF]">{item.title}</span> —{' '}
                      <span className="font-mono text-[#35DDF5]">{item.badgeText}</span> · {item.description}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2547] bg-[#090D1D] px-6 py-3 text-xs text-[#929AB5]">
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={PROFILE.links.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#35DDF5] hover:underline"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={PROFILE.links.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#F1F2FF] hover:text-[#35DDF5]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={PROFILE.links.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#F1F2FF] hover:text-[#35DDF5]"
                >
                  <span>LeetCode</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={PROFILE.links.kaggleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#F1F2FF] hover:text-[#35DDF5]"
                >
                  <span>Kaggle</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <span>@{PROFILE.links.githubUsername}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
