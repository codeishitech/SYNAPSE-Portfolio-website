import {lazy, Suspense, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {detectWebGLCapabilities, useReducedMotionPreference} from '../utils/webgl';
import type {IntroSequenceStage} from '../three/OpeningCanvas';

const OpeningCanvas = lazy(() =>
  import('../three/OpeningCanvas').then((m) => ({default: m.OpeningCanvas})),
);

interface CinematicIntroProps {
  onFinish: () => void;
}

export function CinematicIntro({onFinish}: CinematicIntroProps) {
  const reducedMotion = useReducedMotionPreference();
  const [stage, setStage] = useState<IntroSequenceStage>('init');
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);
  const finishTimerRef = useRef<number | undefined>(undefined);
  const {available: webglAvailable, isSoftwareGl} = detectWebGLCapabilities();

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    finishTimerRef.current = window.setTimeout(() => {
      onFinish();
    }, 520);
  }, [onFinish]);

  useEffect(() => {
    if (reducedMotion) {
      onFinish();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Graceful fallback timer if WebGL is unavailable
    let fallbackTimer: number | undefined;
    if (!webglAvailable) {
      setStage('identity');
      fallbackTimer = window.setTimeout(handleComplete, 2600);
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, [reducedMotion, webglAvailable, handleComplete, onFinish]);

  if (reducedMotion) return null;

  const showIdentity = stage === 'identity';

  return (
    <AnimatePresence>
      <motion.div
        initial={{opacity: 1}}
        animate={{opacity: exiting ? 0 : 1}}
        transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
        className="fixed inset-0 z-50 bg-[#030510] text-[#F6F4FF] overflow-hidden select-none"
        role="dialog"
        aria-label="SYNAPSE Medical Brain Scan Introduction"
      >
        {webglAvailable ? (
          <Suspense fallback={<div className="h-full w-full bg-[#030510]" />}>
            <OpeningCanvas
              isSoftwareGl={isSoftwareGl}
              onSequenceStage={setStage}
              onComplete={handleComplete}
            />
          </Suspense>
        ) : (
          /* Graceful non-WebGL Medical Brain Scan SVG Fallback */
          <div className="h-full w-full bg-[#030510] flex items-start justify-center pt-14 sm:pt-16 px-6">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(114,91,255,0.2)_0%,rgba(22,28,82,0.09)_50%,transparent_74%)]"
              />
              <svg
                viewBox="0 0 360 270"
                className="relative w-72 sm:w-96 h-auto"
                aria-hidden="true"
              >
                {/* Stereotactic calibration corners */}
                <g stroke="#2D337A" strokeWidth="1" fill="none" opacity="0.55">
                  <path d="M44 48 L44 26 L68 26" />
                  <path d="M316 48 L316 26 L292 26" />
                  <path d="M44 218 L44 240 L68 240" />
                  <path d="M316 218 L316 240 L292 240" />
                </g>
                {/* Brainstem */}
                <path
                  d="M172 172 L192 232 C196 238 208 238 210 230 L196 168 Z"
                  fill="#0F1540"
                  stroke="#7D66FF"
                  strokeOpacity="0.72"
                  strokeWidth="1.4"
                />
                {/* Cerebellum with horizontal folia */}
                <path
                  d="M198 164 C226 154 268 158 274 178 C278 196 254 210 222 206 C204 204 194 188 198 164 Z"
                  fill="#121848"
                  stroke="#8A72FF"
                  strokeOpacity="0.78"
                  strokeWidth="1.4"
                />
                <g stroke="#B8ACFF" strokeOpacity="0.45" strokeWidth="1">
                  <path d="M204 172 Q238 168 270 175" />
                  <path d="M202 182 Q238 179 273 185" />
                  <path d="M204 192 Q236 190 264 194" />
                </g>
                {/* Cerebral Cortex Silhouette */}
                <path
                  d="M116 146 C84 146 66 122 68 94 C70 60 104 34 152 30 C196 26 244 40 270 72 C292 98 294 134 274 152 C258 166 224 166 198 156 C188 176 154 186 124 176 C106 170 104 154 116 146 Z"
                  fill="#0B1036"
                  fillOpacity="0.92"
                  stroke="#947DFF"
                  strokeOpacity="0.82"
                  strokeWidth="1.6"
                />
                {/* Topographic Axial Scan Lines */}
                <g stroke="#725BFF" strokeOpacity="0.42" strokeWidth="0.9" fill="none">
                  <line x1="88" y1="74" x2="270" y2="74" />
                  <line x1="72" y1="98" x2="284" y2="98" />
                  <line x1="72" y1="122" x2="282" y2="122" stroke="#D8CEFF" strokeOpacity="0.78" strokeWidth="1.3" />
                  <line x1="108" y1="146" x2="262" y2="146" />
                </g>
                {/* Cortical Sulci & Neural Pathways */}
                <g stroke="#8F7AFF" strokeOpacity="0.58" strokeWidth="1.3" fill="none">
                  <path d="M114 144 C140 132 174 126 212 114" />
                  <path d="M90 96 C116 74 152 66 186 78 C210 86 226 106 238 122" />
                  <path d="M126 52 C148 70 158 92 154 122" />
                  <path d="M188 42 C196 68 190 96 176 118" />
                  <path d="M236 64 C244 90 236 116 216 136" />
                </g>
                {/* Neural Signal Hubs */}
                <circle cx="154" cy="96" r="4" fill="#ECE6FF" />
                <circle cx="104" cy="90" r="3" fill="#9A7EFF" />
                <circle cx="148" cy="54" r="3.2" fill="#B8ACFF" />
                <circle cx="206" cy="68" r="3.5" fill="#ECE6FF" />
                <circle cx="254" cy="108" r="3.2" fill="#9A7EFF" />
                <circle cx="198" cy="122" r="3.8" fill="#D5CBFF" />
                <circle cx="136" cy="148" r="3.2" fill="#9A7EFF" />
              </svg>
            </div>
          </div>
        )}

        {/* Dark Midnight-Navy Bottom Scrim Keeping Brain Unobstructed & Text High-Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-[#030510] via-[#030510]/92 to-transparent"
        />

        {/* Identity Reveal Overlay — Cleanly Separated Below the Active Scan */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center px-4 pb-24 sm:pb-16 text-center">
          <motion.div
            initial={{opacity: 0, y: 14}}
            animate={{
              opacity: showIdentity ? 1 : 0,
              y: showIdentity ? 0 : 14,
            }}
            transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
            className="w-full max-w-lg rounded-2xl border border-[#2C2C6E]/80 bg-[#040715]/94 px-6 py-5 sm:px-8 sm:py-6 shadow-[0_20px_50px_rgba(2,4,12,0.9)]"
          >
            <motion.h1
              initial={{opacity: 0, y: 10, letterSpacing: '0.06em'}}
              animate={{
                opacity: showIdentity ? 1 : 0,
                y: showIdentity ? 0 : 10,
                letterSpacing: showIdentity ? '-0.02em' : '0.05em',
              }}
              transition={{duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
              className="font-display text-4xl sm:text-5xl font-bold text-[#F6F4FF]"
            >
              SYNAPSE
            </motion.h1>

            <motion.p
              initial={{opacity: 0, y: 8}}
              animate={{
                opacity: showIdentity ? 1 : 0,
                y: showIdentity ? 0 : 8,
              }}
              transition={{duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1]}}
              className="mt-2 text-base sm:text-lg font-medium text-[#D6CEFF]"
            >
              A Universe of Intelligence
            </motion.p>

            <motion.p
              initial={{opacity: 0, y: 8}}
              animate={{
                opacity: showIdentity ? 1 : 0,
                y: showIdentity ? 0 : 8,
              }}
              transition={{duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1]}}
              className="mt-2.5 font-mono text-xs tracking-[0.14em] text-[#A89ED6]"
            >
              AI/ML Engineer · Researcher · Builder
            </motion.p>
          </motion.div>
        </div>

        {/* Skip Intro Button — Deep Midnight Navy / Soft Lavender / Electric Violet */}
        <button
          type="button"
          onClick={handleComplete}
          className="fixed bottom-5 right-5 z-10 inline-flex items-center gap-2 rounded-lg border border-[#2D337A] bg-[#06091B]/96 px-4 py-2.5 text-xs font-medium text-[#DCD5FF] hover:border-[#8A63FF]/80 hover:bg-[#0D1336] hover:text-[#F6F4FF] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Skip Introduction</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#B8ACFF]" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
