import {type FormEvent, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {Terminal as TerminalIcon} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {PROJECTS} from '../data/projects';
import {SKILL_GROUPS} from '../data/skills';
import {RESEARCH_DOMAINS} from '../data/research';
import {useReducedMotionPreference} from '../utils/webgl';

interface TerminalEntry {
  id: number;
  command: string;
  output: string[];
}

const QUICK_COMMANDS = ['help', 'about', 'projects', 'skills', 'research', 'github', 'contact'];

function evaluateCommand(raw: string): string[] {
  const cmd = raw.trim().toLowerCase();
  switch (cmd) {
    case 'help':
      return [
        'Available SYNAPSE terminal commands:',
        '  about     — Academic profile, CGPA, and research positioning',
        '  projects  — Audited engineering & research repositories',
        '  skills    — Verified technical stack (Programming, ML/DL, CV, NeuroAI, Dev)',
        '  research  — Active scientific tracks & NIET research assistantship',
        '  github    — Public GitHub repository index (@codeishitech)',
        '  contact   — Verified developer & research profiles',
        '  clear     — Reset terminal transcript',
      ];
    case 'about':
      return [
        `${PROFILE.owner.name} · ${PROFILE.owner.positioning}`,
        `${PROFILE.owner.degree} (${PROFILE.owner.year})`,
        `${PROFILE.owner.institution}, ${PROFILE.owner.location}`,
        `Verified CGPA: ${PROFILE.owner.cgpa}`,
        `Focus: ${PROFILE.owner.researchInterests.join(' | ')}`,
      ];
    case 'projects':
      return PROJECTS.map(
        (p) => `  • ${p.shortTitle} [${p.status}] — ${p.metrics[0]?.value ?? p.domain} (${p.repoUrl})`,
      );
    case 'skills':
      return SKILL_GROUPS.map(
        (g) => `  [${g.name}] ${g.skills.map((s) => s.name).join(', ')}`,
      );
    case 'research':
      return [
        `Domains: ${RESEARCH_DOMAINS.join(' · ')}`,
        '• V1 Neural Encoding (CRCNS pvc-8): Mean EV improved 0.068 -> 0.168 across 24/26 neurons (Manuscript: In Preparation)',
        '• MotorMind EEG-BCI (PhysioNet EEGMMIDB): 69 subjects, 3,013 trials @ 160Hz, 8–30Hz; CSP-LDA LOSO 59.61% (0.6424 ROC-AUC)',
        '• Handwritten Character Recognition (NIET Undergraduate RA): 52 classes, 5 CNN backbones & word segmentation',
      ];
    case 'github':
      return [
        `GitHub Profile: ${PROFILE.links.githubUrl}`,
        'Inspected 24 public repositories (see docs/REPOSITORY_AUDIT.md).',
        'Featured repos: MotorMind-EEG-BCI, Predicting-Primary-Visual-Cortex-V1-Neural-Responses, Character_Recog, PureScan, ai-shopping-decision-agent, Ascendra.',
      ];
    case 'contact':
      return [
        `GitHub:   ${PROFILE.links.githubUrl}`,
        `LinkedIn: ${PROFILE.links.linkedinUrl}`,
        `LeetCode: ${PROFILE.links.leetcodeUrl}`,
        `Kaggle:   ${PROFILE.links.kaggleUrl}`,
      ];
    default:
      return [
        `Command not recognized: "${raw.trim()}". Type "help" to list valid commands.`,
      ];
  }
}

export function InteractiveTerminal() {
  const reducedMotion = useReducedMotionPreference();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      command: 'about',
      output: evaluateCommand('about'),
    },
  ]);
  const nextId = useRef(2);
  const scrollRef = useRef<HTMLDivElement>(null);

  const runCommand = (cmdRaw: string) => {
    const trimmed = cmdRaw.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === 'clear') {
      setEntries([]);
      setInput('');
      return;
    }

    const result = evaluateCommand(trimmed);
    setEntries((prev) => [
      ...prev,
      {id: nextId.current++, command: trimmed, output: result},
    ]);
    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIdx(-1);
    setInput('');

    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    }, 24);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#080B18] overflow-hidden">
      {/* Terminal Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1A2142] bg-[#0D1226] px-4 py-3">
        <div className="flex items-center gap-2">
          <TerminalIcon className="h-4 w-4 text-[#35DDF5]" />
          <span className="font-mono text-xs font-medium text-[#F1F2FF]">
            synapse-cli · codeishitech@mission-control
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="rounded border border-[#232D58] bg-[#080B18] px-2 py-0.5 font-mono text-[11px] text-[#929AB5] hover:border-[#35DDF5]/60 hover:text-[#35DDF5] active:scale-[0.96] transition-all cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Transcript */}
      <div
        ref={scrollRef}
        className="h-72 overflow-y-auto p-4 font-mono text-xs space-y-4 leading-relaxed"
      >
        {entries.length === 0 ? (
          <div className="text-[#929AB5]">Terminal cleared. Type &quot;help&quot; to inspect commands.</div>
        ) : (
          entries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={reducedMotion ? false : {opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              className="space-y-1"
            >
              <div className="text-[#35DDF5]">
                <span className="text-[#725BFF]">$</span> {entry.command}
              </div>
              {entry.output.map((line, i) => (
                <div key={`${entry.id}-${i}`} className="text-[#F1F2FF]/85 whitespace-pre-wrap break-words">
                  {line}
                </div>
              ))}
            </motion.div>
          ))
        )}
      </div>

      {/* Command Prompt Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[#1A2142] bg-[#0B1023] px-4 py-2.5"
      >
        <span className="font-mono text-xs text-[#725BFF]" aria-hidden="true">
          &gt;
        </span>
        <input
          type="text"
          value={input}
          aria-label="SYNAPSE Terminal Input"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && history.length > 0) {
              e.preventDefault();
              const next = Math.min(historyIdx + 1, history.length - 1);
              setHistoryIdx(next);
              setInput(history[next]);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const next = historyIdx - 1;
              if (next < 0) {
                setHistoryIdx(-1);
                setInput('');
              } else {
                setHistoryIdx(next);
                setInput(history[next]);
              }
            }
          }}
          placeholder="Type a command (help, about, projects, skills, research, github, contact, clear)..."
          className="flex-1 bg-transparent font-mono text-xs text-[#F1F2FF] placeholder:text-[#5C668A] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded border border-[#2B3563] bg-[#151A35] px-3 py-1 font-mono text-[11px] text-[#35DDF5] hover:border-[#35DDF5]/60 active:scale-[0.96] transition-all cursor-pointer"
        >
          Run
        </button>
      </form>
    </div>
  );
}
