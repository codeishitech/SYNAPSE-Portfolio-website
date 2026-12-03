import {type FormEvent, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {MessageSquare, Send, X} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {useReducedMotionPreference} from '../utils/webgl';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  route?: {label: string; to: string};
}

const SUGGESTIONS = [
  'What is MotorMind EEG-BCI?',
  'Explain the V1 Neural Encoding result',
  'Tell me about NIET research assistantship',
  'How did LandslideGuard perform in SIH?',
];

function answerPortfolioQuery(query: string): {text: string; route?: {label: string; to: string}} {
  const q = query.toLowerCase();

  if (q.includes('motormind') || q.includes('eeg') || q.includes('bci')) {
    return {
      text: 'MotorMind decodes left- vs. right-hand motor imagery from 201 PhysioNet EEGMMIDB EDF files across 69 participants (160 Hz, 8–30 Hz bandpass, 3,013 consolidated trials). Under strict 69-fold LOSO validation, CSP-LDA achieved 59.61% pooled accuracy (0.6424 ROC-AUC), while EEGNet Fusion V2 remains an active offline research prototype.',
      route: {label: 'Open MotorMind Case Study', to: '/projects/motormind-eeg-bci'},
    };
  }

  if (q.includes('v1') || q.includes('visual') || q.includes('cortex') || q.includes('pvc')) {
    return {
      text: 'On CRCNS pvc-8 Session 01 (26 centered V1 neurons, 540 natural images), cropping frozen VGG-16 Layer 16 features to each neuron’s spatial receptive field increased mean held-out explained variance from 0.068 to 0.168 (~2.5×), improving 24 of 26 units. A research manuscript based on V1 neural response modelling is currently In Preparation.',
      route: {label: 'Open V1 Encoding Study', to: '/projects/v1-neural-response-modelling'},
    };
  }

  if (q.includes('character') || q.includes('ocr') || q.includes('transfer') || q.includes('assistant')) {
    return {
      text: 'Ishita contributes to an ongoing undergraduate research project at NIET (started August 2026) on 52-class handwritten character recognition across VGG16, VGG19, ResNet152, DenseNet201, and Xception with a shared classification head and word segmentation. Final benchmark accuracy numbers remain withheld pending test-split verification.',
      route: {label: 'Inspect Character Recognition', to: '/projects/handwritten-character-recognition'},
    };
  }

  if (q.includes('landslide') || q.includes('sih') || q.includes('northeast')) {
    return {
      text: 'LandslideGuard (SIH26001 Internal Winner / Institutional Representative) models landslide susceptibility across 8 Northeast Indian states using 33,009 samples (GSI + GLC + negative sampling) and SRTM DEM terrain features. XGBoost was selected with 0.315 PR-AUC and 0.860 ROC-AUC.',
      route: {label: 'Open LandslideGuard', to: '/projects/landslide-guard-northeast-india'},
    };
  }

  if (q.includes('purescan') || q.includes('food') || q.includes('ingredient')) {
    return {
      text: 'PureScan (FoodInsight) is a React + Express + Gemini AI prototype offering barcode lookup (40+ local items + Open Food Facts API), label OCR, INS/E-code additive explanations, and dual Healthy/Moderate/Risky + 0–100 intensity scoring.',
      route: {label: 'Inspect PureScan', to: '/projects/purescan-ingredient-analysis'},
    };
  }

  if (q.includes('shopping') || q.includes('agent') || q.includes('recommender')) {
    return {
      text: 'The AI Shopping Decision Agent runs an 8-stage Python/Streamlit pipeline extracting preferences, filtering hard limits, ranking options, and explaining why top products win or get disqualified—with a deterministic rule-based fallback.',
      route: {label: 'Inspect Shopping Agent', to: '/projects/ai-shopping-decision-agent'},
    };
  }

  if (q.includes('ascendra') || q.includes('demo') || q.includes('live')) {
    return {
      text: 'Ascendra is Ishita’s live-deployed React + @xyflow/react career development world platform featuring Career DNA onboarding, quests, boss battles, and a Career Passport.',
      route: {label: 'View Ascendra Case Study', to: '/projects/ascendra-career-world'},
    };
  }

  if (q.includes('cgpa') || q.includes('ishita') || q.includes('college') || q.includes('niet') || q.includes('skill')) {
    return {
      text: `${PROFILE.owner.name} is a third-year B.Tech CSE student at NIET, Greater Noida with a ${PROFILE.owner.cgpa} CGPA, focusing on AI/ML, Computer Vision, Computational Neuroscience, NeuroAI, EEG/BCI, and Medical AI.`,
      route: {label: 'Explore Mission Control', to: '/mission-control'},
    };
  }

  if (q.includes('contact') || q.includes('github') || q.includes('linkedin') || q.includes('kaggle') || q.includes('leetcode')) {
    return {
      text: 'You can reach Ishita via GitHub (@codeishitech), LinkedIn, LeetCode (@codeishitech), and Kaggle (singhishitaa) on the Contact page.',
      route: {label: 'Open Contact Page', to: '/contact'},
    };
  }

  return {
    text: 'I can answer questions grounded in Ishita’s audited portfolio: MotorMind EEG-BCI, V1 Neural Response Modelling, Handwritten Character Recognition, LandslideGuard (SIH26001), PureScan, AI Shopping Agent, Ascendra, skills, and verified academic highlights.',
    route: {label: 'Browse All Projects', to: '/mission-control'},
  };
}

export function PortfolioAssistant() {
  const reducedMotion = useReducedMotionPreference();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'assistant',
      text: 'Welcome to SYNAPSE Guide. Ask about Ishita Singh’s verified projects, EEG/V1 research, NIET assistantship, or technical stack.',
    },
  ]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !logRef.current) return;
    logRef.current.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [messages.length, open, reducedMotion]);

  const sendQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerPortfolioQuery(trimmed);
    setMessages((prev) => [
      ...prev,
      {id: prev.length + 1, sender: 'user', text: trimmed},
      {id: prev.length + 2, sender: 'assistant', text: reply.text, route: reply.route},
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="assistant-trigger"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open SYNAPSE Portfolio Guide"
            initial={reducedMotion ? false : {opacity: 0, scale: 0.92, y: 8}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={reducedMotion ? undefined : {opacity: 0, scale: 0.92, y: 8}}
            whileHover={reducedMotion ? undefined : {y: -2}}
            whileTap={reducedMotion ? undefined : {scale: 0.97}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="inline-flex items-center gap-2 rounded-full border border-[#313B6E] bg-[#0D1226] px-4 py-2.5 text-xs font-medium text-[#F1F2FF] shadow-lg hover:border-[#35DDF5]/70 hover:text-[#35DDF5] transition-colors cursor-pointer"
          >
            <MessageSquare className="h-4 w-4 text-[#35DDF5]" />
            <span>Ask SYNAPSE Guide</span>
          </motion.button>
        ) : (
          <motion.div
            key="assistant-dialog"
            role="dialog"
            aria-label="SYNAPSE Portfolio Guide"
            initial={reducedMotion ? false : {opacity: 0, scale: 0.95, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={reducedMotion ? undefined : {opacity: 0, scale: 0.95, y: 12}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="w-[min(370px,92vw)] origin-bottom-right rounded-xl border border-[#283260] bg-[#0B1023] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between border-b border-[#1D2445] bg-[#0D1226] px-4 py-3">
              <div>
                <div className="font-display text-xs font-semibold text-[#F1F2FF]">
                  SYNAPSE Portfolio Guide
                </div>
                <div className="font-mono text-[10px] text-[#929AB5]">
                  Verified Static Portfolio Reference
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Portfolio Guide"
                className="rounded p-1 text-[#929AB5] hover:text-[#F1F2FF] active:scale-[0.94] transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={logRef} className="max-h-72 overflow-y-auto p-4 space-y-3 text-xs">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={reducedMotion ? false : {opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                  className={`rounded-lg p-3 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'ml-6 bg-[#172047] text-[#F1F2FF]'
                      : 'mr-4 border border-[#1E2547] bg-[#080B18] text-[#929AB5]'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.route && (
                    <Link
                      to={msg.route.to}
                      onClick={() => setOpen(false)}
                      className="mt-2 inline-block font-mono text-[11px] text-[#35DDF5] hover:underline"
                    >
                      → {msg.route.label}
                    </Link>
                  )}
                </motion.div>
              ))}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendQuestion(s)}
                    className="rounded border border-[#232D58] bg-[#0D1226] px-2 py-1 text-[11px] text-[#929AB5] hover:border-[#35DDF5]/60 hover:text-[#F1F2FF] active:scale-[0.97] transition-all text-left cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#1D2445] bg-[#080B18] p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, research, skills..."
                className="flex-1 bg-transparent px-2 text-xs text-[#F1F2FF] placeholder:text-[#5C668A] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#725BFF] text-[#F1F2FF] hover:bg-[#826DFF] active:scale-[0.95] transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
