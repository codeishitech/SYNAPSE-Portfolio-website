import {type FormEvent, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Check, Code2, Copy, Database, ExternalLink, Github, Linkedin} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {useScrollChoreography} from '../utils/useScrollChoreography';
import {useReducedMotionPreference} from '../utils/webgl';

export function ContactPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Research Collaboration');
  const [message, setMessage] = useState('');
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useScrollChoreography(containerRef);

  const handleCopyBrief = async (e: FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    setCopiedNotice(null);

    if (!name.trim() || !message.trim()) {
      setErrorNotice('Please enter your name and brief inquiry message.');
      return;
    }

    const formatted = `[SYNAPSE Inquiry — ${topic}]\nFrom: ${name.trim()}\n\n${message.trim()}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedNotice(
        'Formatted note copied to your clipboard. Paste it directly in a LinkedIn message or GitHub discussion.',
      );
    } catch {
      setCopiedNotice(
        'Prepared note below — select and copy to share via LinkedIn or GitHub.',
      );
    }
  };

  const verifiedProfiles = [
    {
      label: 'GitHub',
      handle: `@${PROFILE.links.githubUsername}`,
      detail: '24 public repositories · Source code & research notebooks',
      url: PROFILE.links.githubUrl,
      icon: Github,
    },
    {
      label: 'LinkedIn',
      handle: PROFILE.owner.name,
      detail: 'Direct messaging, academic updates & collaborations',
      url: PROFILE.links.linkedinUrl,
      icon: Linkedin,
    },
    {
      label: 'LeetCode',
      handle: `@${PROFILE.links.githubUsername}`,
      detail: 'Data structures & algorithmic problem solving',
      url: PROFILE.links.leetcodeUrl,
      icon: Code2,
    },
    {
      label: 'Kaggle',
      handle: 'singhishitaa',
      detail: 'Machine learning notebooks & datasets',
      url: PROFILE.links.kaggleUrl,
      icon: Database,
    },
  ];

  const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <div ref={containerRef} className="min-h-screen bg-[#080B18] text-[#F1F2FF] pt-24 pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={reducedMotion ? false : {opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.48, ease: easeOut}}
          className="border-b border-[#1D2445] pb-8 max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#35DDF5]">
            Verified Profiles &amp; Collaboration
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F1F2FF] text-balance">
            Let&apos;s Build Something Intelligent.
          </h1>
          <p className="mt-3 text-base text-[#929AB5] leading-relaxed">
            Interested in research, engineering, and meaningful applications of AI? Let&apos;s connect.
          </p>
        </motion.header>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Verified Profile Channels */}
          <aside className="reveal-section lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-5">
              <div>
                <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F1F2FF]">
                  Verified Channels
                </h2>
                <p className="mt-1 text-xs text-[#929AB5]">
                  {PROFILE.owner.institution} · {PROFILE.owner.location}
                </p>
              </div>

              <div className="reveal-stagger-group space-y-3 border-t border-[#1A2142] pt-4">
                {verifiedProfiles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="reveal-stagger-item group flex items-center justify-between gap-3 rounded-lg border border-[#1E2547] bg-[#101631] px-4 py-3.5 hover:border-[#35DDF5]/60 hover:bg-[#131B3B] active:scale-[0.99] transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="h-4 w-4 text-[#35DDF5] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F1F2FF] group-hover:text-[#35DDF5] transition-colors">
                            {item.label} <span className="font-mono text-[#929AB5]">· {item.handle}</span>
                          </div>
                          <div className="text-[11px] text-[#929AB5] truncate">{item.detail}</div>
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-[#929AB5] group-hover:text-[#35DDF5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Inquiry Brief Formatter (No unverified email addresses) */}
          <div className="reveal-section lg:col-span-6">
            <form
              onSubmit={handleCopyBrief}
              className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F1F2FF]">
                  Draft a Connection Note
                </h2>
                <p className="mt-1 text-xs text-[#929AB5]">
                  Compose a structured research or engineering note to copy and send directly via LinkedIn or GitHub.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#929AB5]">
                  Your Name &amp; Affiliation
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. A. Sharma · Research Lab / Engineering Team"
                  className="w-full rounded-lg border border-[#232C55] bg-[#080B18] px-3.5 py-2.5 text-sm text-[#F1F2FF] placeholder:text-[#5B6487] focus:border-[#35DDF5] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-topic" className="block text-xs font-medium text-[#929AB5]">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-[#232C55] bg-[#080B18] px-3.5 py-2.5 text-sm text-[#F1F2FF] focus:border-[#35DDF5] focus:outline-none transition-colors"
                >
                  <option value="Research Collaboration">Research Collaboration</option>
                  <option value="NeuroAI / BCI Discussion">NeuroAI / BCI Discussion</option>
                  <option value="AI/ML Engineering Opportunity">AI/ML Engineering Opportunity</option>
                  <option value="Open-Source Repository Discussion">Open-Source Repository Discussion</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#929AB5]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context on your research lab, project, or collaboration..."
                  className="w-full rounded-lg border border-[#232C55] bg-[#080B18] px-3.5 py-2.5 text-sm text-[#F1F2FF] placeholder:text-[#5B6487] focus:border-[#35DDF5] focus:outline-none resize-y transition-colors"
                />
              </div>

              <AnimatePresence mode="wait">
                {errorNotice && (
                  <motion.p
                    key="error"
                    initial={reducedMotion ? false : {opacity: 0, y: 4}}
                    animate={{opacity: 1, y: 0}}
                    exit={reducedMotion ? undefined : {opacity: 0, y: -4}}
                    transition={{duration: 0.16}}
                    className="text-xs text-rose-400"
                    role="alert"
                  >
                    {errorNotice}
                  </motion.p>
                )}

                {copiedNotice && (
                  <motion.p
                    key="copied"
                    initial={reducedMotion ? false : {opacity: 0, y: 4}}
                    animate={{opacity: 1, y: 0}}
                    exit={reducedMotion ? undefined : {opacity: 0, y: -4}}
                    transition={{duration: 0.18}}
                    className="flex items-center gap-1.5 text-xs text-[#35DDF5]"
                    role="status"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{copiedNotice}</span>
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#725BFF] px-5 py-2.5 text-sm font-medium text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy Note</span>
                </button>
                <a
                  href={PROFILE.links.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2C3563] bg-[#151A35] px-4 py-2.5 text-sm font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 active:scale-[0.98] transition-all"
                >
                  <Linkedin className="h-4 w-4 text-[#35DDF5]" />
                  <span>Open LinkedIn</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
